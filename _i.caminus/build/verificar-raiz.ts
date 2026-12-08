import { fileURLToPath } from 'node:url';
import { validarRaizRepositorio } from './blindagem.ts';

await validarRaizRepositorio(fileURLToPath(new URL('../../', import.meta.url)));
