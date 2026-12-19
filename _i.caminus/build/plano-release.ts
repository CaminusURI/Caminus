// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/publicacao.md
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
  patchDocumental = false
): string[] {
  // Validação de aceiteFinal
  if (typeof patchSeguranca !== 'boolean' || (patchSeguranca && aceiteFinal)) throw Error('Patch de segurança incompatível com aceite final.');
  if (typeof patchDocumental !== 'boolean' || (patchDocumental && (patchSeguranca || aceiteFinal)))
    throw Error('Entrega documental incompatível com outro tipo de release.');
  if (typeof aceiteFinal !== 'boolean') {
    throw Error('aceiteFinal deve ser booleano.');
  }

  // Validação de versões
  const padraoVersao = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  if (typeof anterior !== 'string' || typeof versao !== 'string' ||
      !padraoVersao.test(anterior) || !padraoVersao.test(versao)) {
    throw Error('Versões devem estar no formato X.Y.Z sem zeros extras e sem prefixos.');
  }

  const [anteriorMajor, anteriorMinor, anteriorPatch] = anterior.split('.').map(BigInt);

  // Versão anterior deve ser 0.2.N com N decimal canônico (sem zeros extras)
  if (anteriorMajor !== 0n || anteriorMinor !== 2n || anteriorPatch < 0n) {
    throw Error('Versão anterior deve ser 0.2.N com N decimal canônico.');
  }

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

  // Regras de versão
  if (aceiteFinal === false) {
    // Versão deve ser 0.2.(N+1)
    const esperada = `0.2.${anteriorPatch + 1n}`;
    if (versao !== esperada) {
      throw Error(`Para aceiteFinal=false, versão deve ser ${esperada}, recebida ${versao}.`);
    }
    // O patch de segurança não altera o conjunto de integrações aceitas.
    const novas = aceitasSet.size - publicadasSet.size;
    if (patchSeguranca && novas !== 0) throw Error('Patch de segurança exige o mesmo conjunto de integrações.');
    if (patchDocumental && novas !== 0) throw Error('Entrega documental exige as mesmas integrações.');
    if (!patchSeguranca && !patchDocumental && novas !== 1) {
      throw Error(`O incremento exige uma nova integração. Encontradas ${novas}.`);
    }
  } else {
    // Versão deve ser 0.3.0
    if (versao !== '0.3.0') {
      throw Error(`Para aceiteFinal=true, versão deve ser 0.3.0, recebida ${versao}.`);
    }
    // Catálogo inteiro presente nas DUAS listas
    if (aceitasSet.size !== catalogo.length || publicadasSet.size !== catalogo.length) {
      throw Error('Para aceiteFinal=true, ambas as listas devem conter exatamente o catálogo inteiro.');
    }
  }

  return ['docs', ...aceitasSet];
}
