import { execFile } from 'node:child_process';
import { link, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { montarProdutoConfigurado, montarResolvedorNoEstagio } from './montar-resolvedor.ts';

const executar = promisify(execFile);

const args = process.argv.slice(2);
if (args[0] === '--pacote') {
  if (args.length !== 2 || !args[1]) throw new Error('Uso: montar-produto --pacote <saida.tar.gz>');
  const saida = resolve(args[1]);
  const trabalho = await mkdtemp(join(dirname(saida), '.caminus-'));
  try {
    const estagio = join(trabalho, 'produto');
    const temporario = join(trabalho, 'produto.tar.gz');
    await mkdir(estagio);
    await montarResolvedorNoEstagio(estagio, []);
    await executar('tar', ['-czf', temporario, '-C', estagio, '404.html', 'index.html'], { windowsHide: true });
    await link(temporario, saida);
  } finally {
    await rm(trabalho, { recursive: true, force: true });
  }
} else {
  if (args.length !== 1 || !args[0]) throw new Error('Uso: montar-produto <diretório de estágio vazio>');
  await montarProdutoConfigurado(args[0]);
}
