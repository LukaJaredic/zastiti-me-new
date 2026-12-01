import type { Locale } from '@/lib/i18n';

import type { Block } from './article';

/**
 * The library's publications for parents (Biblioteka): the three the
 * client sent in November 2026 first, then the old site's three, newest
 * first. The text is the approved copy, with all-caps titles in sentence
 * case. Titles stay in the original in both languages, matching the covers
 * and the PDFs.
 *
 * `cover` is a file in public/images/library/; a publication without one
 * shows a plain paper slip. `file` is where the row opens the publication,
 * linked, not copied here: for the client's three, the publisher's copy
 * the client named; for the old site's, the publisher's own copy on the digital library
 * of the Faculty of Philosophy in Novi Sad. A publication without one is a
 * plain row.
 */

type Localized = Record<Locale, string>;

export type Publication = {
  slug: string;
  /** The original title: the books are only in Serbian, so English keeps it. */
  title: string;
  /** Left out where the publisher names no author. */
  author?: string;
  publisher: Localized;
  /** Left out where the client sent none. */
  description?: Localized;
  cover?: { src: string; width: number; height: number };
  file?: string;
};

export const publications: Publication[] = [
  {
    slug: 'razumijevanje-digitalnog-nasilja',
    title: 'Razumijevanje digitalnog nasilja',
    author: 'Branko Džakula',
    publisher: {
      me: 'Centar za građansko obrazovanje (CGO), 2025',
      en: 'Centre for Civic Education (CGO), 2025',
    },
    // The brochure is landscape: this is the half of its cover with the title.
    cover: {
      src: '/images/library/razumijevanje-digitalnog-nasilja.webp',
      width: 288,
      height: 410,
    },
    file: 'https://media.cgo-cce.org/2025/09/Brosura_digitalno-nasilje.pdf',
  },
  {
    slug: 'sta-je-digitalno-nasilje',
    title: 'Šta je digitalno nasilje i kako da ga zaustavimo?',
    publisher: { me: 'UNICEF', en: 'UNICEF' },
    // The publisher's own subtitle, from its Serbian and English pages.
    description: {
      me: '10 stvari koje adolescenti i mladi žele da znaju o nasilju na internetu',
      en: '10 things teens want to know about cyberbullying',
    },
    // A web page, not a PDF, so there is no cover.
    file: 'https://www.unicef.org/serbia/zaustavimo-digitalno-nasilje',
  },
  {
    slug: 'sta-je-seksualno-zlostavljanje',
    title: 'Dakle, što je to seksualno zlostavljanje?',
    author: 'Jovana Bujišić',
    publisher: {
      me: 'Savjet Evrope, 2020',
      en: 'Council of Europe, 2020',
    },
    // Landscape, with the title across it: shown whole on the paper slip.
    cover: { src: '/images/library/sta-je-seksualno-zlostavljanje.webp', width: 288, height: 192 },
    // The PDF itself, which the gov.me article the client named links to.
    file: 'https://rm.coe.int/translation-so-this-is-sexual-abuse-mon/16809ee4fd',
  },
  {
    slug: 'digitalno-nasilje',
    title: 'Digitalno nasilje',
    author: 'Bojana Dinić',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2022',
      en: 'Faculty of Philosophy in Novi Sad, 2022',
    },
    description: {
      me: 'Priručnik o fenomenu digitalnog nasilja sa analizom oblika, posljedica i strategija prevazilaženja.',
      en: 'A handbook on the phenomenon of digital violence with analysis of forms, consequences, and strategies for overcoming.',
    },
    cover: { src: '/images/library/digitalno-nasilje.webp', width: 288, height: 411 },
    file: 'https://digitalna.ff.uns.ac.rs/sites/default/files/db/books/978-86-6065-705-5-korigovano%20BD.pdf',
  },
  {
    slug: 'vodic-za-prevenciju',
    title: 'Vodič za prevenciju rizične upotrebe društvenih mreža',
    author: 'Bojana Dinić',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2021',
      en: 'Faculty of Philosophy in Novi Sad, 2021',
    },
    description: {
      me: 'Praktični vodič za roditelje i nastavnike o prevenciji rizičnog ponašanja.',
      en: 'A practical guide for parents and teachers on preventing risky behavior.',
    },
    cover: { src: '/images/library/vodic-za-prevenciju.webp', width: 288, height: 387 },
    file: 'https://digitalna.ff.uns.ac.rs/sites/default/files/db/books/978-86-6065-654-6.pdf',
  },
  {
    slug: 'rizicna-upotreba',
    title: 'Rizična upotreba društvenih mreža kod adolescenata',
    author: 'Bojana Dinić et al.',
    publisher: {
      me: 'Filozofski fakultet u Novom Sadu, 2021',
      en: 'Faculty of Philosophy in Novi Sad, 2021',
    },
    description: {
      me: 'Studija o uzrocima i efektima prekomjerne upotrebe društvenih mreža kod mladih.',
      en: 'A study of the causes and effects of excessive social media use among young people.',
    },
    // The PDF has no designed cover: this is its title page.
    cover: { src: '/images/library/rizicna-upotreba.webp', width: 288, height: 410 },
    file: 'https://digitalna.ff.uns.ac.rs/sites/default/files/db/books/978-86-6065-650-8.pdf',
  },
];

/*
 * DEMO: the guides and books below stand in until the client sends real
 * ones. `demo: true` marks each on the page. The guides are made up; the
 * books are real, free material from Childnet, picked to show the shelves,
 * not chosen by the client. Replace them all. (The videos are the client's.)
 */

/** The three kinds of guide, with the approved names from the old site. */
export type GuideTopic = 'techGuides' | 'legalAdvice' | 'psychSupport';

export type Guide = {
  slug: string;
  topic: GuideTopic;
  title: Localized;
  summary: Localized;
  body: Record<Locale, Block[]>;
  demo?: boolean;
};

export const guides: Guide[] = [
  {
    slug: 'roditeljska-kontrola-na-telefonu',
    topic: 'techGuides',
    demo: true,
    title: {
      me: 'Kako uključiti roditeljsku kontrolu na djetetovom telefonu',
      en: 'How to turn on parental controls on your child’s phone',
    },
    summary: {
      me: 'Korak po korak za Android i iPhone, i šta te postavke mogu, a šta ne.',
      en: 'Step by step for Android and iPhone, and what those settings can and can’t do.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Roditeljska kontrola ne zamjenjuje razgovor s djetetom, ali može da ograniči vrijeme pred ekranom i sadržaj koji nije za njegov uzrast.',
        },
        { type: 'h2', text: 'Na Android telefonu' },
        {
          type: 'ul',
          items: [
            'Instaliraj aplikaciju Google Family Link na svoj telefon.',
            'Poveži djetetov Google nalog sa svojim.',
            'Podesi dnevno vrijeme i odobravanje novih aplikacija.',
          ],
        },
        { type: 'h2', text: 'Na iPhone telefonu' },
        {
          type: 'ul',
          items: [
            'Otvori Podešavanja, pa Vrijeme pred ekranom.',
            'Uključi ograničenja sadržaja i privatnosti.',
            'Postavi šifru koju dijete ne zna.',
          ],
        },
      ],
      en: [
        {
          type: 'p',
          text: 'Parental controls don’t replace talking with your child, but they can limit screen time and content that isn’t right for their age.',
        },
        { type: 'h2', text: 'On an Android phone' },
        {
          type: 'ul',
          items: [
            'Install the Google Family Link app on your phone.',
            'Link your child’s Google account to yours.',
            'Set a daily time limit and approval for new apps.',
          ],
        },
        { type: 'h2', text: 'On an iPhone' },
        {
          type: 'ul',
          items: [
            'Open Settings, then Screen Time.',
            'Turn on Content & Privacy Restrictions.',
            'Set a passcode your child doesn’t know.',
          ],
        },
      ],
    },
  },
  {
    slug: 'kada-se-obratiti-policiji',
    topic: 'legalAdvice',
    demo: true,
    title: {
      me: 'Kada se obratiti policiji zbog digitalnog nasilja',
      en: 'When to go to the police about digital violence',
    },
    summary: {
      me: 'Koji oblici nasilja na internetu su krivično djelo i kako sačuvati dokaze prije prijave.',
      en: 'Which forms of online violence are a crime, and how to keep proof before you report.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Prijetnje, ucjena i dijeljenje intimnih snimaka djeteta nijesu samo kršenje pravila mreže: to su krivična djela i treba ih prijaviti policiji.',
        },
        {
          type: 'p',
          text: 'Prije prijave sačuvaj dokaze: snimke ekrana s datumom, linkove do profila i poruka. Ne briši ništa i ne odgovaraj nasilniku.',
        },
      ],
      en: [
        {
          type: 'p',
          text: 'Threats, blackmail and sharing a child’s intimate images aren’t just against a network’s rules: they are crimes and should be reported to the police.',
        },
        {
          type: 'p',
          text: 'Before you report, keep proof: dated screenshots and links to the profiles and messages. Don’t delete anything and don’t reply to the abuser.',
        },
      ],
    },
  },
  {
    slug: 'kako-podrzati-dijete',
    topic: 'psychSupport',
    demo: true,
    title: {
      me: 'Kako podržati dijete koje trpi nasilje na internetu',
      en: 'How to support a child who is being abused online',
    },
    summary: {
      me: 'Šta reći u prvom razgovoru, a šta izbjegavati, da bi dijete i sljedeći put došlo kod tebe.',
      en: 'What to say in the first conversation, and what to avoid, so your child comes to you again.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Kada ti dijete kaže da ga neko vrijeđa ili prijeti na internetu, najvažnije je da ostaneš smiren i da mu zahvališ što ti je reklo.',
        },
        { type: 'h2', text: 'Šta izbjegavati' },
        {
          type: 'ul',
          items: [
            'Ne oduzimaj telefon kao kaznu: dijete će sljedeći put prećutati.',
            'Ne krivi dijete za ono što mu se desilo.',
            'Ne reaguj sam prema nasilniku bez dogovora s djetetom.',
          ],
        },
      ],
      en: [
        {
          type: 'p',
          text: 'When your child tells you someone is insulting or threatening them online, the most important thing is to stay calm and thank them for telling you.',
        },
        { type: 'h2', text: 'What to avoid' },
        {
          type: 'ul',
          items: [
            'Don’t take their phone away as a punishment: next time they’ll keep quiet.',
            'Don’t blame your child for what happened to them.',
            'Don’t confront the abuser yourself without agreeing it with your child.',
          ],
        },
      ],
    },
  },
];

export function findGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}

/** Who a video is for: its shelf in the library and the door that shows it. */
export type VideoAudience = 'kids' | 'parents';

/**
 * A video on YouTube; it plays on the page when tapped. The client's
 * spots, with the titles and authors as the client sent them (titles in
 * sentence case). The PRIMA spots speak to adults, so they are on the
 * parents' shelf.
 */
export type Video = {
  youtubeId: string;
  audience: VideoAudience;
  title: string;
  /** Who made it, as the client credits it. */
  source: string;
  /**
   * The video's thumbnail, a file in public/images/library/video/, so the
   * page asks nothing of YouTube before the visitor taps play. Without one
   * the frame is plain paper.
   */
  thumbnail?: { src: string; width: number; height: number };
  demo?: boolean;
};

const thumbnail = (youtubeId: string) => ({
  src: `/images/library/video/${youtubeId}.webp`,
  width: 640,
  height: 360,
});

export const videos: Video[] = [
  {
    youtubeId: 'KvBrbLyRw8U',
    audience: 'kids',
    title: 'Suzbijanje nasilja na internetu',
    source: 'Djeca Crne Gore',
    thumbnail: thumbnail('KvBrbLyRw8U'),
  },
  {
    youtubeId: 'gUsXc91y75c',
    audience: 'kids',
    title: 'Vršnjačko nasilje: šta je i kako se boriti protiv njega?',
    source: 'UKMD Sarajevo',
    thumbnail: thumbnail('gUsXc91y75c'),
  },
  {
    youtubeId: 'FAPcOyNMR90',
    audience: 'kids',
    title: 'Cyberbullying - prevencija nasilja na internetu i društvenim mrežama',
    source: 'Centar Krugovi - Circles Center',
    thumbnail: thumbnail('FAPcOyNMR90'),
  },
  {
    youtubeId: 'SHogU2AmIY8',
    audience: 'kids',
    title: 'Tolerancija',
    source: 'Zlatko Grgić, 1967. (Zagreb Film - Atlantic Film, Zurich)',
    thumbnail: thumbnail('SHogU2AmIY8'),
  },
  {
    youtubeId: 'JGqJ4zpObdw',
    audience: 'parents',
    title: 'Seksualno nasilje nije dječija igra I',
    source: 'NVO PRIMA',
    thumbnail: thumbnail('JGqJ4zpObdw'),
  },
  {
    youtubeId: 'np3Jkj9GY5Y',
    audience: 'parents',
    title: 'Seksualno nasilje nije dječija igra II',
    source: 'NVO PRIMA',
    thumbnail: thumbnail('np3Jkj9GY5Y'),
  },
];

/** The videos on one audience's shelf. */
export const videosFor = (audience: VideoAudience) => videos.filter((v) => v.audience === audience);

/** A book for kids: it opens at `url` in a new tab, like the publications. */
export type Book = {
  slug: string;
  /** The book's own title. */
  title: string;
  source: string;
  url: string;
  /** A 3:4 cover in public/images/library/; without one, a paper slip. */
  cover?: { src: string; width: number; height: number };
  demo?: boolean;
};

export const books: Book[] = [
  {
    slug: 'digiduck',
    title: 'Digiduck’s Big Decision',
    source: 'Childnet',
    url: 'https://www.childnet.com/wp-content/uploads/2021/11/DigiDuck-eBook.pdf',
    // The book's first page.
    cover: { src: '/images/library/digiduck.webp', width: 288, height: 384 },
    demo: true,
  },
  {
    slug: 'hanni',
    title: 'Hanni and the Magic Window',
    source: 'Childnet',
    url: 'https://www.childnet.com/blog/take-an-adventure-through-online-safety-with-our-new-book-hanni-and-the-magic-window/',
    // Childnet's cover picture is a two-page spread: its left half.
    cover: { src: '/images/library/hanni.webp', width: 288, height: 384 },
    demo: true,
  },
];
