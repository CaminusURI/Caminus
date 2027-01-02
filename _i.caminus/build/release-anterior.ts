// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md
import { versaoEstavel } from "./plano-release.ts";
/** Lê o JSON do último release estável e preserva a ordem dos pacotes.
 * Confere a forma dos digests. A verificação dos bytes cabe à publicação.
 * O planejador valida os IDs contra o catálogo depois desta leitura.
 */
export function lerReleaseAnterior(dados: unknown): { versao: string; publicadas: string[] } {
  if (typeof dados !== 'object' || dados === null || Array.isArray(dados)) {
    throw Error('Dados devem ser um objeto não nulo.');
  }

  const { draft, prerelease, tag_name, assets } = dados as Record<string, unknown>;

  if (draft !== false) {
    throw Error('draft deve ser false.');
  }
  if (prerelease !== false) {
    throw Error('prerelease deve ser false.');
  }
  if (typeof tag_name !== 'string' || !tag_name.startsWith('v') || !versaoEstavel(tag_name.slice(1))) {
    throw Error('tag_name deve ser vX.Y.Z com componentes decimais canônicos.');
  }
  if (!Array.isArray(assets) || Object.getPrototypeOf(assets) !== Array.prototype) {
    throw Error('assets deve ser um array.');
  }

  const versao = tag_name.slice(1);
  const produto = `caminus-${versao}.zip`;
  const docs = `caminus-docs-${versao}.zip`;
  const nomes = new Set<string>();
  const ids: string[] = [];

  for (const asset of assets) {
    if (typeof asset !== 'object' || asset === null || Array.isArray(asset)) {
      throw Error('Cada asset deve ser um objeto não nulo.');
    }
    const { name, state, size, digest } = asset as Record<string, unknown>;

    if (typeof name !== 'string' || nomes.has(name)) {
      throw Error('Nome de arquivo inválido ou duplicado.');
    }
    nomes.add(name);

    if (state !== 'uploaded') {
      throw Error('state deve ser "uploaded".');
    }
    if (typeof size !== 'number' || !Number.isSafeInteger(size) || size <= 0) {
      throw Error('size deve ser inteiro seguro positivo.');
    }
    if (typeof digest !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(digest)) {
      throw Error('digest deve ser sha256: seguido de 64 hex minúsculos.');
    }

    if (versao === '0.2.0' || name === produto || name === docs) continue;
    const id = /^caminus-([a-z][a-z0-9]*)-/.exec(name)?.[1];
    if (!id || name !== `caminus-${id}-${versao}.zip`) {
      throw Error('Pacote incompatível com a versão publicada.');
    }
    ids.push(id);
  }

  if (versao === '0.2.0') {
    if (nomes.size !== 1 || !nomes.has('caminus-0.2.0.tar.gz')) {
      throw Error('v0.2.0 deve ter exatamente um asset: caminus-0.2.0.tar.gz.');
    }
    return { versao, publicadas: [] };
  }

  if (!nomes.has(produto) || !nomes.has(docs) || !ids.length) {
    throw Error('Falta o produto, a documentação ou o pacote de integração.');
  }

  return { versao, publicadas: ids };
}
