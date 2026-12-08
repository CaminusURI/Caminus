import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { publicarCheckout, validarVersaoProduto } from './publicar-pages.ts';

const args = process.argv.slice(2);
const raiz = fileURLToPath(new URL('../../', import.meta.url));
if (args[0] === 'produto') {
  const [, versao, opcao] = args;
  if (!versao || args.length > 3 || (opcao !== undefined && opcao !== '--dry-run')) {
    throw new Error('Uso: npm run release -- produto X.Y.Z [--dry-run]');
  }
  validarVersaoProduto(versao);
  if (opcao === '--dry-run') {
    console.log('Simulação de release-produto.yml para caminus-' + versao + '.tar.gz');
  } else {
    await publicarCheckout(raiz, versao);
  }
} else {
  const legado = fileURLToPath(new URL('../../.ia.rules/scenarios/release/scripts/release-publish-resume.js', import.meta.url));
  const resultado = spawnSync(process.execPath, [legado, ...args], { cwd: raiz, stdio: 'inherit', windowsHide: true });
  if (resultado.error) throw resultado.error;
  process.exitCode = resultado.status ?? 1;
}
