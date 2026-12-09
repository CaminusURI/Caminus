import { execFile } from 'node:child_process';
import { copyFile, link, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import estrutura from '../config/estrutura.json' with { type: 'json' };

const executar = promisify(execFile);
const fontesGestao = new URL('../gestao/', import.meta.url);
const arquivosGestao = new Map([
  ['caminus.yml', '.github/workflows/caminus.yml'],
  ['caminus.md', '.github/ISSUE_TEMPLATE/caminus.md'],
  ['politica.json', '_i.actions/politica.json'],
]);
const cliInstalada = '_i.actions/caminus.mjs';

const args = process.argv.slice(2);
if (args[0] === '--pacote' && args.length === 2 && args[1].endsWith('.zip')) {
  const saida = resolve(args[1]);
  const trabalho = await mkdtemp(join(dirname(saida), '.caminus-'));
  try {
    const estagio = join(trabalho, 'produto');
    const temporario = join(trabalho, 'produto.zip');
    await mkdir(estagio);
    const compilador = fileURLToPath(new URL('../prototipos/interfaces/compilar.mjs', import.meta.url));
    await executar(process.execPath, [compilador, '--produto', '--estagio', estagio], { windowsHide: true });
    await copyFile(new URL('../' + estrutura.fontesProduto.indice, import.meta.url), join(estagio, 'index.html'));
    for (const [fonte, relativo] of arquivosGestao) {
      const destino = join(estagio, relativo);
      await mkdir(dirname(destino), { recursive: true });
      await copyFile(new URL('distribuicao/' + fonte, fontesGestao), destino);
    }
    const dependencias = createRequire(new URL('../prototipos/interfaces/package.json', import.meta.url));
    await dependencias('esbuild').build({
      entryPoints: [fileURLToPath(new URL('cli.ts', fontesGestao))],
      outfile: join(estagio, cliInstalada),
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node24',
    });
    const entradas = ['404.html', 'index.html', ...arquivosGestao.values(), cliInstalada];
    const zip = fileURLToPath(new URL('arquivo-zip.py', import.meta.url));
    await executar(process.platform === 'win32' ? 'python' : 'python3', [zip, 'produto', temporario, estagio, ...entradas]);
    await link(temporario, saida);
  } finally {
    await rm(trabalho, { recursive: true, force: true });
  }
} else {
  throw new Error('Uso: montar-produto --pacote <saida.zip>');
}
