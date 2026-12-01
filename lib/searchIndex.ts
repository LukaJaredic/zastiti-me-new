import {activities} from '@/content/activities';
import type {Block} from '@/content/article';
import {glossary, hasGlossary} from '@/content/glossary';
import {books, guides, publications, videos, videosFor} from '@/content/library';
import {partners} from '@/content/partners';
import {team} from '@/content/team';
import {glossaryPath, sosPath} from '@/components/siteNav';
import type {Locale} from './i18n';
import type {Messages} from './messages';
import type {SearchEntry} from './search';
import {sections} from './sections';
import {sentenceCase} from './text';

/**
 * Everything the search can find, in one language: the pages and their
 * sections, the kids' questions, what is in the library, the activities and
 * the glossary. Built from content/ at deploy time and served as one file
 * (app/[locale]/search.json).
 *
 * The index is a list of sources, one per kind of thing. To make something
 * new searchable, add a source, or a part to its page in `pages`. Items in
 * a collection (a new guide, an activity) are found without any change here.
 *
 * Addresses inside a source leave the language out; searchIndex() adds it.
 */

type Source = (locale: Locale, m: Messages) => SearchEntry[];

/* ---- Reading the copy as plain text ---------------------------------- */

/**
 * Running text without its glossary marks: "[[words|slug]]" is "words".
 * searchIndex() does this to every entry, so the sources don't have to.
 */
const plain = (text: string) => text.replace(/\[\[([^\]|]+)\|[^\]]+\]\]/g, '$1');

/** A sentence the copy gives in pieces (the parents' advice). */
type Marked = {part1?: string; highlight: string; part2?: string};
const marked = (text: Marked) => [text.part1, text.highlight, text.part2].filter(Boolean).join(' ');

/** The kids' answers arrive as a little HTML. */
const withoutTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** An article's text (content/article.ts). */
const article = (body: Block[]) =>
  body.map((block) => (block.type === 'ul' ? block.items.join(' ') : block.text)).join(' ');

const list = (items: string[]) => items.join(', ');
const all = (...texts: string[]) => texts.join(' ');

/** "Demo · Vodič" while the entry is a stand-in (TODO.md). */
const kindOf = (kind: string, m: Messages, isDemo?: boolean) =>
  isDemo ? `${m.library.demo.label} · ${kind}` : kind;

/* ---- Pages and their sections ---------------------------------------- */

type Part = {id: string; title: string; text: string; more?: string};
type Page = {path: string; title: string; text: string; more?: string; parts?: Part[]};

function pages(locale: Locale, m: Messages): Page[] {
  const {parents, kids, app, about, contact, library, metadata, collaborators} = m;
  const {keywords} = m.search;
  const {menu} = m.components.header;
  const {tips, quiz} = m.components;
  const violence = m['digital-violence'];
  const networks = list(Object.values(violence.reportLinks).map((link) => link.name));
  const advice = [
    {
      title: marked(parents['advice1-title']),
      points: [
        marked(parents['advice1-item1']),
        all(parents['advice1-item2-intro'], list(Object.values(parents.platform))),
        marked(parents['advice1-item3']),
      ],
    },
    {
      title: marked(parents['advice2-title']),
      points: [
        marked(parents['advice2-item1']),
        marked(parents['advice2-item2']),
        marked(parents['advice2-item3']),
        marked(parents['advice2-item4']),
      ],
    },
    {
      title: marked(parents['advice3-title']),
      points: [
        marked(parents['advice3-item1']),
        marked(parents['advice3-item2']),
        marked(parents['advice3-item3']),
        marked(parents['advice3-item4']),
      ],
    },
  ];

  return [
    {
      path: sosPath,
      title: m.sos['hero-title'],
      text: m.sos['hero-subtitle'],
      more: all(m.home.sosDescription, keywords.sos),
    },
    {
      path: '/roditelji',
      title: m.home.parentsTitle,
      text: parents['hero-subtitle'],
      more: keywords.parents,
      parts: [
        {
          id: sections.parents.emergency,
          title: sentenceCase(parents['emergency-title']),
          text: list([
            parents['emergency-item1'],
            parents['emergency-item2'],
            parents['emergency-item3'],
            parents['emergency-item4'],
          ]),
          more: all(marked(parents['emergency-description']), keywords.emergency),
        },
        {
          id: sections.parents.report,
          title: violence.reportSectionTitle,
          text: networks,
          more: keywords.report,
        },
        {
          id: sections.parents.advice,
          title: sentenceCase(parents['key-advice-title']),
          text: list(advice.map((group) => group.title)),
          more: all(...advice.flatMap((group) => group.points), keywords.advice),
        },
      ],
    },
    {
      path: '/djeca',
      title: m.home.kidsTitle,
      text: kids['hero-subtitle'],
      more: keywords.kids,
      parts: [
        {
          id: sections.kids.violence,
          title: violence.pageTitle,
          text: violence.introLine1,
          more: all(
            violence.introLine2,
            ...Object.values(violence.examples).flatMap((e) => [e.title, e.description]),
            keywords.violence,
          ),
        },
        {
          id: sections.kids.report,
          title: violence.reportSectionTitle,
          text: networks,
          more: keywords.report,
        },
        {
          id: sections.kids.tips,
          title: sentenceCase(tips.advice.title),
          text: list(Object.values(tips.ageGroups)),
          more: all(
            ...[tips.advice.under8, tips.advice['8-12'], tips.advice['13-plus']].flat().map((tip) => plain(marked(tip))),
            keywords.tips,
          ),
        },
        {
          id: sections.kids.quiz,
          title: sentenceCase(quiz.title),
          text: kids['interactive-desc'],
          more: keywords.quiz,
        },
      ],
    },
    {
      path: '/aplikacija',
      title: menu.app,
      text: app.hero.title,
      more: all(app.hero.lead, app.hero.body, keywords.app),
      parts: [
        {
          id: sections.app.purpose,
          title: app.purpose.title,
          text: app.purpose.para1,
          more: all(
            app.purpose.para2,
            ...[app.purpose.social, app.purpose.messaging, app.purpose.email, app.purpose.games].flatMap(
              (item) => [item.title, item.description],
            ),
          ),
        },
        {
          id: sections.app.detects,
          title: app.detects.title,
          text: list([
            app.detects.grooming.title,
            app.detects.sexting.title,
            app.detects.abuse.title,
          ]),
          more: all(
            app.detects.intro,
            app.detects.grooming.description,
            app.detects.sexting.description,
            app.detects.abuse.description,
            app.detects.other.description,
            app.detects.note,
          ),
        },
        {
          id: sections.app.shows,
          title: app.shows.title,
          text: app.shows.para1,
          more: all(app.shows.para2, app.warns.title, app.warns.para1, app.warns.para2),
        },
        {
          id: sections.app.stats,
          title: app.stats.title,
          text: list([app.stats.phoneTime, app.stats.appTime, app.stats.messages]),
          more: all(app.stats.intro, app.stats.note),
        },
        {
          id: sections.app.sos,
          title: app.sos.title,
          text: app.sos.para2,
          more: all(
            app.sos.para1,
            app.sos.para3,
            ...[app.sos.psychologist, app.sos.forensics, app.sos.lawyer].flatMap((item) => [
              item.title,
              item.description,
            ]),
            app.sos.note,
          ),
        },
        {
          id: sections.app.privacy,
          title: app.privacy.title,
          text: app.privacy.intro,
          more: all(
            ...[app.privacy.encrypted, app.privacy.automated, app.privacy.deleted].flatMap((item) => [
              item.title,
              item.description,
            ]),
          ),
        },
        {
          id: sections.app.install,
          title: app.install.title,
          text: app.install.para,
          more: keywords.install,
        },
      ],
    },
    {
      path: '/aktivnosti',
      title: menu.activities,
      text: m.activities.introLine1,
    },
    {
      path: '/biblioteka',
      title: menu.library,
      text: metadata['library-description'],
      more: keywords.library,
      parts: [
        {
          id: sections.library.publications,
          title: library.shelves.publications,
          text: library.subheading,
        },
        {
          id: sections.library.guides,
          title: library.shelves.guides,
          text: list([m.rest.techGuides, m.rest.legalAdvice, m.rest.psychSupport]),
        },
        // Only while the shelf is on the page (it has videos).
        ...(videosFor('parents').length > 0
          ? [
              {
                id: sections.library.parentVideos,
                title: library.shelves.parentVideos,
                text: list(videosFor('parents').map((v) => v.title)),
              },
            ]
          : []),
        {
          id: sections.library.videos,
          title: sentenceCase(kids['videos-title']),
          text: kids['videos-desc'],
        },
        {
          id: sections.library.books,
          title: sentenceCase(kids['ebookstore-title']),
          text: kids['ebookstore-desc'],
        },
      ],
    },
    {
      path: '/o-nama',
      title: menu.about,
      text: about.hero.subtitle,
      more: keywords.about,
      parts: [
        {
          id: sections.about.mission,
          title: sentenceCase(about.mission.title),
          text: about.mission.para2,
          more: all(about.mission.para1, about.history.title, about.history.para),
        },
        {
          id: sections.about.activities,
          title: sentenceCase(about.activities.title),
          text: list([
            about.activities.freeHelp.title,
            about.activities.education.title,
            about.activities.workshops.title,
            about.activities.research.title,
          ]),
          more: all(
            about.activities.freeHelp.description,
            about.activities.education.description,
            about.activities.workshops.description,
            about.activities.research.description,
          ),
        },
        {
          id: sections.about.team,
          title: sentenceCase(collaborators['team-title']),
          text: collaborators.description,
          more: all(
            ...team.flatMap((field) => [
              field.label[locale],
              ...field.members.flatMap((member) => [member.name, member.role[locale]]),
            ]),
          ),
        },
        {
          id: sections.about.partners,
          title: sentenceCase(collaborators['partners-title']),
          text: collaborators['partners-description'],
          more: all(...partners.map((partner) => partner.name[locale])),
        },
        {
          id: sections.about.support,
          title: sentenceCase(about.support.title),
          text: list([
            about.support.donate.title,
            sentenceCase(about.support.volunteer.title),
            sentenceCase(about.support.spread.title),
          ]),
          more: all(
            about.support.donate.description,
            about.support.volunteer.description,
            about.support.spread.description,
          ),
        },
      ],
    },
    {
      path: '/kontakt',
      title: menu.contact,
      text: metadata['contact-description'],
      more: all(
        contact.addressLine1,
        contact.addressLine2,
        contact.emailValue,
        contact.phoneValueFormatted,
        keywords.contact,
      ),
    },
    // The glossary has its page only in languages it is complete in.
    ...(hasGlossary(locale)
      ? [
          {
            path: glossaryPath,
            title: m.components.footer.quickLinks.glossary,
            text: metadata['glossary-description'],
            more: keywords.glossary,
          },
        ]
      : []),
  ];
}

/** Each page, then its sections, which say which page they are on. */
const pageEntries: Source = (locale, m) =>
  pages(locale, m).flatMap((page) => [
    {
      href: page.path,
      kind: m.search.kinds.page,
      title: page.title,
      text: page.text,
      more: page.more,
    },
    ...(page.parts ?? []).map((part) => ({
      href: `${page.path}#${part.id}`,
      kind: page.title,
      title: part.title,
      text: part.text,
      more: part.more,
    })),
  ]);

/* ---- Everything else, one source per kind ---------------------------- */

/** The kids' ten questions: each opens at its own row (components/Questions.tsx). */
const questionEntries: Source = (locale, m) =>
  Object.entries(m['digital-violence'].faqs).map(([id, faq]) => ({
    href: `/djeca#${id}`,
    kind: m['digital-violence'].faqSectionTitle,
    title: faq.question,
    text: withoutTags(faq.answer),
  }));

/** Publications, videos and books open at their place on the library's shelves. */
const publicationEntries: Source = (locale, m) =>
  publications.map((p) => ({
    href: `/biblioteka#${p.slug}`,
    kind: m.search.kinds.publication,
    title: p.title,
    text: p.description?.[locale] ?? p.publisher[locale],
    more: all(p.author ?? '', p.publisher[locale]),
  }));

const guideEntries: Source = (locale, m) =>
  guides.map((g) => ({
    href: `/biblioteka/vodici/${g.slug}`,
    kind: kindOf(m.search.kinds.guide, m, g.demo),
    title: g.title[locale],
    text: g.summary[locale],
    more: all(m.rest[g.topic], article(g.body[locale])),
  }));

const videoEntries: Source = (locale, m) =>
  videos.map((v) => ({
    href: `/biblioteka#${v.youtubeId}`,
    kind: kindOf(m.search.kinds.video, m, v.demo),
    title: v.title,
    text: v.source,
    // The shelf it is on, so "video za roditelje" finds the parents' ones.
    more: v.audience === 'parents' ? m.library.shelves.parentVideos : sentenceCase(m.kids['videos-title']),
  }));

const bookEntries: Source = (locale, m) =>
  books.map((b) => ({
    href: `/biblioteka#${b.slug}`,
    kind: kindOf(m.search.kinds.book, m, b.demo),
    title: b.title,
    text: b.source,
  }));

const activityEntries: Source = (locale, m) =>
  activities.map((a) => ({
    href: `/aktivnosti/${a.slug}`,
    kind: kindOf(m.search.kinds.activity, m, a.demo),
    title: a.title[locale],
    text: a.summary[locale],
    more: article(a.body[locale]),
  }));

/** Glossary terms open at their anchor on the glossary page, where it exists. */
const termEntries: Source = (locale, m) =>
  hasGlossary(locale)
    ? glossary.map((entry) => ({
        href: `${glossaryPath}#${entry.slug}`,
        kind: m.components.footer.quickLinks.glossary,
        title: entry.term[locale]!,
        text: entry.definition[locale]!,
      }))
    : [];

/**
 * In the order equal matches are shown: pages first, the glossary last.
 */
const sources: Source[] = [
  pageEntries,
  questionEntries,
  guideEntries,
  publicationEntries,
  videoEntries,
  bookEntries,
  activityEntries,
  termEntries,
];

export function searchIndex(locale: Locale, m: Messages): SearchEntry[] {
  return sources
    .flatMap((source) => source(locale, m))
    .map((entry) => ({
      href: `/${locale}${entry.href}`,
      kind: entry.kind,
      title: entry.title,
      text: plain(entry.text),
      more: entry.more && plain(entry.more),
    }));
}
