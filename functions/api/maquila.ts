import type { Env } from '../_lib/env';
import { handleLead } from '../_lib/lead';

export const onRequestPost: PagesFunction<Env> = (ctx) => handleLead('maquila', ctx);
