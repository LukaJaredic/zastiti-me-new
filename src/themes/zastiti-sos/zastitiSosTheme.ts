import { defineTheme } from '@astryxdesign/core/theme';

import { accents, accentTokens } from '../zastiti/audience';
import { zastitiTheme } from '../zastiti/zastitiTheme';

/** The SOS report pages: the brand theme with the SOS coral as accent. */
export const zastitiSosTheme = defineTheme({
  name: 'zastiti-sos',
  extends: zastitiTheme,
  tokens: accentTokens(accents.sos),
});
