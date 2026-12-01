# TODO

- [ ] **Replace demo content:** swap the made-up and borrowed entries for the client's real ones.
  - `content/activities.ts`: the four activities (and their two pictures in `public/images/activities/`).
  - `content/library.ts`: the three guides and the two Childnet books (and their covers).
- [ ] **Underline links in running text:** links inside paragraphs (the ten questions' answers, the UNICEF source line) differ from the text around them only by colour, which fails WCAG 1.4.1. Give the theme's inline `Link` an underline in `src/themes/zastiti/zastitiTheme.ts`, and leave nav, footer and card links as they are.
- [ ] **Hydration error when switching language:** a hydration error appears after changing the language with the header's ME/EN switch. Find out where it comes from and fix it.
- [ ] **Ekavian to ijekavian:** the copy still has ekavian forms from the old site (such as "rešenje", "sprečim" and "zloupotrebi", fixed so far only in the ten questions). Check all Montenegrin text in `content/` for ekavian forms and change them to ijekavian.
- [ ] **Remove demo elements:** once nothing is marked `demo: true`, take out what only demo content needs: the "Demo" label on items, the demo notices on the activities list, the library and each activity or guide page, and the `demo` messages in `content/messages/*.json`.
