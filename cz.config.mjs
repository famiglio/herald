/**
 * @file czg configuration for this project: the questions of `pnpm commit`.
 * @see {@link https://cz-git.qbb.sh/config/ | czg documentation}
 */

import { definePrompt } from 'czg';
import { config } from '@famiglio/cz-config';

export default definePrompt({
  ...config,
});
