import { defineTheme } from '@astryxdesign/core/theme';

import { accents, accentTokens } from '../zastiti/audience';
import { zastitiTheme } from '../zastiti/zastitiTheme';

/** "Za djecu" pages: the brand theme with the kids sun as accent. */
export const zastitiDjecaTheme = defineTheme({
  name: 'zastiti-djeca',
  extends: zastitiTheme,
  tokens: accentTokens(accents.kids),
});
