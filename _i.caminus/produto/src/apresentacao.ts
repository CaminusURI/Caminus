export interface VistaCaminus {
  idioma: string;
  titulo: string;
  mensagem: string;
  aviso: string;
  rotuloRepetir: string;
  rotuloDestino: string;
  podeRepetir: boolean;
}

/** Atualiza o modelo montado, preservando os controles e a ação manual da tentativa. */
export function criarApresentacao(raiz: HTMLElement, pathname: string) {
  function obter(id: string): HTMLElement {
    const elemento = raiz.querySelector<HTMLElement>('#' + id);
    if (!elemento) throw new Error('Elemento ausente no modelo Caminus: #' + id);
    return elemento;
  }
  const titulo = obter('title');
  const mensagem = obter('message');
  const caminho = obter('path');
  const aviso = obter('notice');
  const repetir = obter('retry');
  const destino = obter('destination');
  const documento = raiz.ownerDocument;
  caminho.textContent = pathname.split(/[?#]/, 1)[0];

  return function apresentar(vista: VistaCaminus): void {
    documento.documentElement.lang = vista.idioma;
    documento.title = vista.titulo + ' · Caminus';
    titulo.textContent = vista.titulo;
    mensagem.textContent = vista.mensagem;
    aviso.textContent = vista.aviso;
    repetir.textContent = vista.rotuloRepetir;
    repetir.hidden = !vista.podeRepetir;
    destino.textContent = vista.rotuloDestino;
  };
}
