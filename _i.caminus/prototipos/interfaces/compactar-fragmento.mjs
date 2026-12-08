const arte = new Set(['art', 'landscape', 'matrix', 'sign', 'progress']);

/** Prepara a árvore parse5 para a serialização dos fragmentos de produção. */
export function compactarFragmento(no) {
  if (!no.childNodes || no.tagName === 'pre' || no.tagName === 'textarea') return;
  const classe = no.attrs?.find(atributo => atributo.name === 'class')?.value;
  no.childNodes = no.childNodes.filter(filho => filho.nodeName !== '#comment');
  for (const filho of no.childNodes) {
    if (filho.nodeName === '#text') {
      filho.value = filho.value.replace(/[\t\n\f\r ]+/g, ' ');
    } else {
      compactarFragmento(filho);
    }
  }
  // As células decorativas são posicionadas por CSS. Em texto misto, o espaço
  // entre irmãos inline pode ser o único separador entre duas palavras.
  if (arte.has(classe)) {
    no.childNodes = no.childNodes.filter(filho => filho.nodeName !== '#text' || filho.value !== ' ');
  }
}
