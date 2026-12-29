/* ═════════════ DES DÉCORS POUR VOIR ═════════════ les lieux que Doriane pourrait traverser, après la montagne. Le tout premier essai de chacun. */
import { algues } from './algues.js';
import { bancs } from './bancs.js';
import { epaves } from './epaves.js';
import { jardin } from './jardin.js';
import { port } from './port.js';
import { rues } from './rues.js';
import { ruesPlat } from './rues-plat.js';
export const FOND = [bancs, epaves, algues, jardin];
export const VILLE = [port, rues, ruesPlat];
export const DECORS = [...FOND, ...VILLE];
