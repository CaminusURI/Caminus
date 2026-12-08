const arte = new Set(['art', 'landscape', 'matrix', 'sign', 'progress']);

/** Prepara a árvore parse5 para a serialização dos fragmentos de produção. */
export function compactarFragmento(no) {
  if (!no.childNodes) return;
  const classe = no.attrs?.find(atributo => atributo.name === 'class')?.value;
  no.childNodes = no.childNodes.filter(filho =>
    filho.nodeName !== '#comment' &&
    !(arte.has(classe) && filho.nodeName === '#text' && /^[\t\n\f\r ]*$/.test(filho.value)));
  for (const filho of no.childNodes) compactarFragmento(filho);
}
