import type {Locale} from '@/lib/i18n';

/**
 * The library's publications for parents (Biblioteka), newest first. The
 * text is the approved copy from the old site, with its all-caps titles in
 * sentence case.
 *
 * `cover` is a file in public/images/library/; a publication without one
 * shows a plain paper slip. `file` is the publication's PDF or link: none
 * has arrived yet, so the rows don't open anything. Add it and the row
 * becomes a link.
 */

type Localized = Record<Locale, string>;

export type Publication = {
  slug: string;
  title: Localized;
  author: string;
  publisher: Localized;
  description: Localized;
  cover?: {src: string; width: number; height: number};
  file?: string;
};

export const publications: Publication[] = [
  {
    slug: 'digitalno-nasilje',
    title: {me: 'Digitalno nasilje', en: 'Digitalno nasilje'},
    author: 'Bojana Dinić',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2022',
      en: 'Faculty of Philosophy in Novi Sad, 2022',
    },
    description: {
      me: 'Priručnik o fenomenu digitalnog nasilja sa analizom oblika, posljedica i strategija prevazilaženja.',
      en: 'A handbook on the phenomenon of digital violence with analysis of forms, consequences, and strategies for overcoming.',
    },
    cover: {src: '/images/library/digitalno-nasilje.webp', width: 288, height: 411},
  },
  {
    slug: 'vodic-za-prevenciju',
    title: {
      me: 'Vodič za prevenciju rizične upotrebe društvenih mreža',
      en: 'Guide to preventing risky social media use',
    },
    author: 'Bojana Dinić',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2021',
      en: 'Faculty of Philosophy in Novi Sad, 2021',
    },
    description: {
      me: 'Praktični vodič za roditelje i nastavnike o prevenciji rizičnog ponašanja.',
      en: 'A practical guide for parents and teachers on preventing risky behavior.',
    },
    cover: {src: '/images/library/vodic-za-prevenciju.webp', width: 288, height: 387},
  },
  {
    slug: 'rizicna-upotreba',
    title: {
      me: 'Rizična upotreba društvenih mreža kod adolescenata',
      en: 'Risky social media use among adolescents',
    },
    author: 'Bojana Dinić et al.',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2021',
      en: 'Faculty of Philosophy in Novi Sad, 2021',
    },
    description: {
      me: 'Studija o uzrocima i efektima prekomjerne upotrebe društvenih mreža kod mladih.',
      en: 'A study of the causes and effects of excessive social media use among young people.',
    },
  },
];
