// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md
/** Somente versões estáveis entram no canal latest. */
export function versaoEstavel(valor: unknown): valor is string {
  return typeof valor === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(valor);
}

/** Incrementa apenas o componente de maior impacto, inclusive durante a série zero. */
export function proximaVersao(base: string, impacto: 'major' | 'minor' | 'patch'): string {
  if (!versaoEstavel(base)) throw Error('Base SemVer inválida.');
  const [maior, menor, correcao] = base.split('.').map(BigInt);
  switch (impacto) {
    case 'major': return `${maior + 1n}.0.0`;
    case 'minor': return `${maior}.${menor + 1n}.0`;
    case 'patch': return `${maior}.${menor}.${correcao + 1n}`;
    default: throw Error('Impacto SemVer inválido.');
  }
}

/**
 * Confere a transição da última versão estável para a candidata.
 * A supervisão fornece os nomes publicados, os aceites comprovados na revisão
 * e o aceite final das Issues. Uma divergência interrompe o planejamento.
 * Retorna os complementos em ordem de aceite, sem modificar as listas.
 */
export function planejarComplementos(
  anterior: string,
  versao: string,
  publicadas: readonly string[],
  aceitas: readonly string[],
  aceiteFinal: boolean,
  patchSeguranca = false,
  patchDocumental = false,
  impacto: Parameters<typeof proximaVersao>[1] = patchSeguranca || patchDocumental ? 'patch' : 'minor'
): string[] {
  // Validação de aceiteFinal
  if (typeof patchSeguranca !== 'boolean' || (patchSeguranca && aceiteFinal)) throw Error('Patch de segurança incompatível com aceite final.');
  if (typeof patchDocumental !== 'boolean' || (patchDocumental && (patchSeguranca || aceiteFinal)))
    throw Error('Entrega documental incompatível com outro tipo de release.');
  if (typeof aceiteFinal !== 'boolean') {
    throw Error('aceiteFinal deve ser booleano.');
  }

  const esperada = proximaVersao(anterior, impacto);
  if (versao !== esperada) throw Error(`Versão esperada para ${impacto}: ${esperada}.`);
  if ((patchSeguranca || patchDocumental) && impacto !== 'patch')
    throw Error('Correção isolada exige incremento patch.');

  // Catálogo fechado de nomes exatos
  const catalogo = Object.freeze([
    'jekyll', 'eleventy', 'astro', 'hugo', 'zola', 'pelican',
    'mkdocs', 'docusaurus', 'vitepress', 'hexo', 'sphinx',
    'gatsby', 'nextjs', 'nuxt', 'sveltekit'
  ]);

  // Uma cópia dos valores verificados evita reler entradas ou invocar iteradores externos.
  function validarLista(lista: readonly string[], nomeParametro: string): Set<string> {
    if (!Array.isArray(lista) || Object.getPrototypeOf(lista) !== Array.prototype ||
        lista.length > catalogo.length || Reflect.ownKeys(lista).length !== lista.length + 1) {
      throw Error(`Lista inválida em ${nomeParametro}.`);
    }
    const conjunto = new Set<string>();
    for (let i = 0; i < lista.length; i++) {
      const campo = Object.getOwnPropertyDescriptor(lista, i);
      if (!campo?.enumerable || !Object.hasOwn(campo, 'value') || typeof campo.value !== 'string') {
        throw Error(`${nomeParametro} deve conter apenas strings.`);
      }
      const item = campo.value;
      if (!catalogo.includes(item)) {
        throw Error(`Nome inválido em ${nomeParametro}: "${item}".`);
      }
      if (conjunto.has(item)) {
        throw Error(`Repetição em ${nomeParametro}: "${item}".`);
      }
      conjunto.add(item);
    }
    return conjunto;
  }

  const publicadasSet = validarLista(publicadas, 'publicadas');
  const aceitasSet = validarLista(aceitas, 'aceitas');

  // Preservar todas as publicadas entre as aceitas
  for (const p of publicadasSet) {
    if (!aceitasSet.has(p)) {
      throw Error('Todas as integrações em publicadas devem estar presentes em aceitas.');
    }
  }

  // O aceite final não atribui significado especial a nenhum número de versão.
  const novas = aceitasSet.size - publicadasSet.size;
  if (novas > 1 || (novas && impacto === 'patch'))
    throw Error('Cada nova integração exige seu próprio release de funcionalidade.');
  if (aceiteFinal && publicadasSet.size !== catalogo.length)
    throw Error('Aceite final exige o catálogo inteiro já publicado.');

  return ['docs', ...aceitasSet];
}
