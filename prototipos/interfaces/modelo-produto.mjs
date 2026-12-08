/** Combina a arte e o progresso das fontes aprovadas sem duplicar controles. */
export function prepararModelo(modelo, processamento, elementos) {
  function encontrar(raiz, atributo, valor) {
    const encontrados = elementos(raiz).filter(no =>
      no.attrs?.some(a => a.name === atributo && a.value.split(/\s+/).includes(valor)));
    if (encontrados.length !== 1) throw new Error('Esperado um elemento ' + atributo + '=' + valor);
    return encontrados[0];
  }
  const matriz = encontrar(modelo, 'class', 'matrix');
  const seta = encontrar(processamento, 'class', 'matrix');
  const progresso = encontrar(processamento, 'class', 'progress');
  const repetir = encontrar(modelo, 'id', 'retry');
  matriz.attrs.push({ name: 'data-cena', value: 'erro' });
  for (const no of [seta, progresso]) no.attrs.push({ name: 'data-cena', value: 'processamento' });
  seta.parentNode = matriz.parentNode;
  seta.parentNode.childNodes.push(seta);
  progresso.parentNode = repetir.parentNode;
  progresso.parentNode.childNodes.splice(progresso.parentNode.childNodes.indexOf(repetir), 0, progresso);

  const destino = encontrar(modelo, 'id', 'destination');
  destino.attrs = destino.attrs.filter(a => a.name !== 'href');
  // Estes textos pertencem ao cenário de edição; a primeira tentativa define os reais.
  for (const id of ['path', 'title', 'message', 'destination']) encontrar(modelo, 'id', id).childNodes = [];
}
