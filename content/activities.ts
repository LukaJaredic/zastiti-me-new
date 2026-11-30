import type {Locale} from '@/lib/i18n';

/**
 * What the organisation did (Aktivnosti), newest first. Each entry has its
 * own page at /aktivnosti/<slug>.
 *
 * DEMO: every entry below is made up, to show the page until the client
 * sends real activities. `demo: true` marks it as such on the list and on
 * its page. Replace them, don't edit them into real ones: delete the lot
 * and add the real entries without the flag.
 */

type Localized = Record<Locale, string>;

/** A piece of an activity's text: a paragraph, a subheading or a list. */
export type Block =
  | {type: 'p'; text: string}
  | {type: 'h2'; text: string}
  | {type: 'ul'; items: string[]};

export type Activity = {
  slug: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  title: Localized;
  /** One sentence for the list. */
  summary: Localized;
  body: Record<Locale, Block[]>;
  /**
   * A picture of the activity, 16:9, in public/images/activities/: the
   * list shows it beside the entry and the activity's page above its text.
   * Optional: without one the list shows a plain paper slip and the page
   * goes straight to the text.
   */
  image?: {src: string; width: number; height: number; alt: Localized};
  demo?: boolean;
};

export const activities: Activity[] = [
  {
    slug: 'radionica-sigurni-internet',
    date: '2026-11-12',
    demo: true,
    // Demo picture: a crop of the About page's illustration.
    image: {
      src: '/images/activities/radionica-sigurni-internet.webp',
      width: 800,
      height: 450,
      alt: {
        me: 'Ruke sa svih strana slažu štit od komada slagalice',
        en: 'Hands from every side fit together a shield made of puzzle pieces',
      },
    },
    title: {
      me: 'Radionica o sigurnom internetu za učenike sedmog razreda',
      en: 'A safe internet workshop for seventh graders',
    },
    summary: {
      me: 'Dva školska časa o tome kako prepoznati digitalno nasilje i kome se obratiti.',
      en: 'Two school lessons on recognising digital violence and who to turn to.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'U jednoj podgoričkoj osnovnoj školi održali smo radionicu za učenike sedmog razreda. Kroz primjere iz svakodnevnog života razgovarali smo o tome šta je digitalno nasilje i kako izgleda na društvenim mrežama i u igrama.',
        },
        {
          type: 'p',
          text: 'Učenici su u malim grupama osmišljavali odgovore na situacije koje su im poznate, od ružnih komentara do lažnih profila.',
        },
        {type: 'h2', text: 'Šta smo naučili'},
        {
          type: 'ul',
          items: [
            'Kako sačuvati dokaz, snimkom ekrana, prije nego što se nešto obriše.',
            'Kako blokirati i prijaviti nalog na svakoj mreži.',
            'Kome se obratiti: roditelju, nastavniku ili nama.',
          ],
        },
      ],
      en: [
        {
          type: 'p',
          text: 'We held a workshop for seventh graders at a primary school in Podgorica. Using everyday examples, we talked about what digital violence is and how it shows up on social networks and in games.',
        },
        {
          type: 'p',
          text: 'In small groups, the students worked out answers to situations they know, from nasty comments to fake profiles.',
        },
        {type: 'h2', text: 'What we learned'},
        {
          type: 'ul',
          items: [
            'How to keep proof, with a screenshot, before something is deleted.',
            'How to block and report an account on each network.',
            'Who to turn to: a parent, a teacher or us.',
          ],
        },
      ],
    },
  },
  {
    slug: 'predavanje-za-roditelje',
    date: '2026-10-21',
    demo: true,
    // Demo picture: a crop of the About page's illustration.
    image: {
      src: '/images/activities/predavanje-za-roditelje.webp',
      width: 800,
      height: 450,
      alt: {
        me: 'Roditelji, djeca i stručnjakinja zajedno se smiju',
        en: 'Parents, children and an expert smiling together',
      },
    },
    title: {
      me: 'Predavanje za roditelje: kako razgovarati s djetetom o internetu',
      en: 'A talk for parents: how to talk with your child about the internet',
    },
    summary: {
      me: 'Večernje predavanje i razgovor s roditeljima o povjerenju, pravilima i znakovima upozorenja.',
      en: 'An evening talk and conversation with parents about trust, rules and warning signs.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Roditelji su se okupili na večernjem predavanju o tome kako započeti razgovor s djetetom o onome što radi na internetu, bez zabrana koje dijete samo nauči da zaobiđe.',
        },
        {
          type: 'p',
          text: 'Posebno smo se zadržali na znakovima koji mogu ukazati na to da dijete trpi nasilje: povlačenje, nagle promjene raspoloženja i izbjegavanje telefona.',
        },
      ],
      en: [
        {
          type: 'p',
          text: 'Parents gathered for an evening talk on how to start a conversation with their child about what they do online, without bans a child only learns to get around.',
        },
        {
          type: 'p',
          text: 'We spent extra time on the signs that a child may be suffering violence: withdrawing, sudden changes of mood and avoiding their phone.',
        },
      ],
    },
  },
  {
    slug: 'obuka-za-nastavnike',
    date: '2026-09-30',
    demo: true,
    title: {
      me: 'Obuka za nastavnike o prepoznavanju digitalnog nasilja',
      en: 'Training for teachers on recognising digital violence',
    },
    summary: {
      me: 'Jednodnevna obuka za nastavnike i stručne saradnike o tome kako reagovati kada učenik prijavi nasilje.',
      en: 'A one-day training for teachers and school counsellors on how to respond when a student reports violence.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Nastavnici i stručni saradnici iz nekoliko škola prošli su jednodnevnu obuku o prepoznavanju digitalnog nasilja među učenicima.',
        },
        {
          type: 'p',
          text: 'Kroz primjere smo vježbali prvi razgovor s učenikom koji prijavi nasilje i korake koje škola treba da preduzme nakon toga.',
        },
      ],
      en: [
        {
          type: 'p',
          text: 'Teachers and school counsellors from several schools took a one-day training on recognising digital violence among students.',
        },
        {
          type: 'p',
          text: 'Through examples, we practised the first conversation with a student who reports violence and the steps the school should take after it.',
        },
      ],
    },
  },
  {
    slug: 'anketa-o-digitalnim-navikama',
    date: '2026-06-05',
    demo: true,
    title: {
      me: 'Anketa o digitalnim navikama srednjoškolaca',
      en: 'A survey of secondary school students’ digital habits',
    },
    summary: {
      me: 'Upitnik o tome koliko vremena mladi provode na mrežama i s čime se tamo susreću.',
      en: 'A questionnaire on how much time young people spend online and what they come across there.',
    },
    body: {
      me: [
        {
          type: 'p',
          text: 'Srednjoškolci su anonimno popunjavali upitnik o tome koliko vremena provode na društvenim mrežama, koje aplikacije koriste i da li su doživjeli neki oblik digitalnog nasilja.',
        },
        {
          type: 'p',
          text: 'Rezultati nam pomažu da radionice i savjete prilagodimo onome s čime se mladi zaista susreću.',
        },
      ],
      en: [
        {
          type: 'p',
          text: 'Secondary school students anonymously filled in a questionnaire on how much time they spend on social networks, which apps they use and whether they have experienced any form of digital violence.',
        },
        {
          type: 'p',
          text: 'The results help us fit our workshops and advice to what young people actually come across.',
        },
      ],
    },
  },
];

export function findActivity(slug: string): Activity | undefined {
  return activities.find((a) => a.slug === slug);
}
