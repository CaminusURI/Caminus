import perfil from '../../config/caminus.json';
import catalogo from './idiomas/catalogo.json';
import { criarApresentacao } from './apresentacao.ts';
import { criarNavegacao, type EstadoNavegacao } from './navegacao.ts';
import { DadosInvalidos } from './resolver-rota.ts';

type Idioma = keyof typeof catalogo;
type Chave = keyof typeof catalogo['pt-BR']['estados'];

function idiomaDaTela(escolha: string): Idioma {
  if (Object.hasOwn(catalogo, escolha)) return escolha as Idioma;
  if (escolha === 'auto') {
    for (const tag of navigator.languages) {
      if (/^pt(?:-|$)/i.test(tag)) return 'pt-BR';
      if (/^en(?:-|$)/i.test(tag)) return 'en-US';
      if (/^es(?:-|$)/i.test(tag)) return 'es';
      if (/^zh(?:$|-(?:Hans|CN|SG)(?:-|$))/i.test(tag)) return 'zh-Hans';
    }
  }
  return 'pt-BR';
}

function chaveDaVista(estado: EstadoNavegacao): Chave {
  if (estado.estado !== 'falha-consulta') return estado.estado;
  const erro = estado.erro;
  if (erro instanceof DOMException && erro.name === 'TimeoutError') return 'timeout';
  if (erro instanceof DadosInvalidos || erro instanceof RangeError) return 'dados-invalidos';
  return 'rede';
}

function montar(): void {
  const modelo = document.querySelector<HTMLTemplateElement>('template[data-modelo]');
  if (!modelo) throw new Error('Modelo da 404 ausente.');
  modelo.replaceWith(modelo.content);
  const raiz = document.querySelector<HTMLElement>('[data-interface="erro"]');
  if (!raiz) throw new Error('Interface da 404 ausente.');
  const seletor = raiz.querySelector<HTMLSelectElement>('#language');
  const rotulo = raiz.querySelector<HTMLElement>('#lang-label');
  const repetir = raiz.querySelector<HTMLButtonElement>('#retry');
  const destino = raiz.querySelector<HTMLAnchorElement>('#destination');
  if (!seletor || !rotulo || !repetir || !destino) throw new Error('Controles da 404 incompletos.');

  const apresentar = criarApresentacao(raiz, location.pathname);
  const automatico = new Option('', 'auto');
  seletor.add(automatico);
  seletor.value = 'pt-BR';
  let atual: EstadoNavegacao = { estado: 'processando' };
  const atualizar = (estado: EstadoNavegacao) => {
    atual = estado;
    const chave = chaveDaVista(estado);
    const idioma = idiomaDaTela(seletor.value);
    const textos = catalogo[idioma];
    const { titulo, mensagem } = textos.estados[chave];
    raiz.dataset.estado = chave;
    raiz.dataset.interface = chave === 'processando' || chave === 'abrindo' ? 'processamento' : 'erro';
    rotulo.textContent = textos.idioma;
    automatico.textContent = textos.automatico;
    apresentar({ idioma, titulo, mensagem, aviso: estado.estado === 'http' ? 'HTTP ' + estado.status : titulo,
      rotuloRepetir: textos.repetir, rotuloDestino: textos.abrir,
      podeRepetir: ['ausente', 'rede', 'timeout', 'http', 'html'].includes(chave) });
  };
  const baseInstalada = document.querySelector<HTMLMetaElement>('meta[name="caminus-base"]')?.content;
  const perfilLocal = baseInstalada ? { ...perfil, basePublica: baseInstalada, aliasesPublicacao: [] } : perfil;
  const tentar = criarNavegacao(location, perfilLocal, destino, atualizar);
  seletor.addEventListener('change', () => atualizar(atual));
  repetir.addEventListener('click', tentar);
  void tentar();
}

montar();
