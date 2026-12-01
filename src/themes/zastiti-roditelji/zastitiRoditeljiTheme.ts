import { defineTheme } from '@astryxdesign/core/theme';

import { accents, accentTokens } from '../zastiti/audience';
import { zastitiTheme } from '../zastiti/zastitiTheme';

/** "Za roditelje" pages: the brand theme with the parents teal as accent. */
export const zastitiRoditeljiTheme = defineTheme({
  name: 'zastiti-roditelji',
  extends: zastitiTheme,
  tokens: accentTokens(accents.parents),
});
