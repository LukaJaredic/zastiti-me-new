/**
 * The anchors of each page's sections. A page sets them as its sections'
 * ids, and everything that links to a section reads them from here: the
 * page's own jump links, "Pogledaj više" on the doors, and the search
 * (lib/searchIndex.ts). So a link can't point at an id that isn't there.
 */
export const sections = {
  parents: {
    emergency: 'hitno',
    report: 'prijava',
    advice: 'savjeti',
    publications: 'publikacije',
    guides: 'vodici',
    videos: 'video',
  },
  kids: {
    violence: 'nasilje',
    questions: 'pitanja',
    report: 'prijava',
    tips: 'surfanje',
    quiz: 'kviz',
    videos: 'video',
    books: 'knjige',
  },
  library: {
    publications: 'publikacije',
    guides: 'vodici',
    parentVideos: 'video-za-roditelje',
    videos: 'video',
    books: 'knjige',
  },
  app: {
    purpose: 'cemu-sluzi',
    detects: 'sta-prepoznaje',
    shows: 'sta-prikazuje',
    stats: 'statistika',
    sos: 'sos-podrska',
    privacy: 'privatnost',
    install: 'instalacija',
  },
  about: {
    mission: 'misija',
    activities: 'aktivnosti',
    team: 'tim',
    partners: 'partneri',
    support: 'podrska',
  },
} as const;
