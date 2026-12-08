// Interação exclusiva da prévia. Os resultados vêm de cenários locais.
import catalogo from '../../produto/src/idiomas/catalogo.json';

const messages = {
  "pt-BR": {
    "nav": [
      "Processamento",
      "Erro",
      "Sem JavaScript"
    ],
    "navLabel": "Interfaces em avaliação",
    "steps": [
      "Lendo o endereço…",
      "Procurando o destino…",
      "Conferindo o código e o destino…",
      "Preparando a navegação…",
      "Destino pronto. A simulação termina aqui."
    ],
    "replay": "Repetir simulação",
    "simulate": "Simular",
    "checking": "Conferindo novamente…",
    "same": "A tentativa simulada retornou o mesmo resultado.",
    "open": "Abrir destino de exemplo",
    "cenarios": [
      {
        "rotulo": "Ausência confirmada",
        "estado": "codigo-ausente"
      },
      {
        "rotulo": "Reserva comprovada",
        "reserva": {
          "titulo": "Caminho reservado",
          "mensagem": "Esta pasta ainda não tem um link cadastrado. Peça o endereço a quem o enviou."
        }
      },
      {
        "rotulo": "Ausência sem confirmação",
        "estado": "ausente"
      },
      {
        "rotulo": "Código inválido",
        "estado": "rota-invalida"
      },
      {
        "rotulo": "Falha de rede",
        "estado": "rede"
      },
      {
        "rotulo": "Tempo esgotado",
        "estado": "timeout"
      },
      {
        "rotulo": "Falha HTTP",
        "estado": "http"
      },
      {
        "rotulo": "Dados inválidos",
        "estado": "dados-invalidos"
      },
      {
        "rotulo": "Resposta inesperada",
        "estado": "html"
      },
      {
        "rotulo": "Navegação impedida",
        "estado": "navegacao-impedida"
      }
    ]
  },
  "en-US": {
    "nav": [
      "Loading",
      "Error",
      "No JavaScript"
    ],
    "navLabel": "Interface previews",
    "steps": [
      "Reading the address…",
      "Looking up the destination…",
      "Checking the code and destination…",
      "Preparing to open the link…",
      "Destination ready. The preview ends here."
    ],
    "replay": "Replay preview",
    "simulate": "Preview",
    "checking": "Checking again…",
    "same": "The simulated attempt returned the same result.",
    "open": "Open example destination",
    "cenarios": [
      {
        "rotulo": "Confirmed absence",
        "estado": "codigo-ausente"
      },
      {
        "rotulo": "Confirmed reservation",
        "reserva": {
          "titulo": "Reserved path",
          "mensagem": "This folder has no link yet. Ask the sender for the correct address."
        }
      },
      {
        "rotulo": "Unconfirmed absence",
        "estado": "ausente"
      },
      {
        "rotulo": "Invalid code",
        "estado": "rota-invalida"
      },
      {
        "rotulo": "Network error",
        "estado": "rede"
      },
      {
        "rotulo": "Timeout",
        "estado": "timeout"
      },
      {
        "rotulo": "HTTP error",
        "estado": "http"
      },
      {
        "rotulo": "Invalid data",
        "estado": "dados-invalidos"
      },
      {
        "rotulo": "Unexpected response",
        "estado": "html"
      },
      {
        "rotulo": "Navigation blocked",
        "estado": "navegacao-impedida"
      }
    ]
  },
  "es": {
    "nav": [
      "En curso",
      "Error",
      "Sin JavaScript"
    ],
    "navLabel": "Vistas previas",
    "steps": [
      "Leyendo la dirección…",
      "Buscando el destino…",
      "Comprobando el código y el destino…",
      "Preparando la navegación…",
      "Destino listo. Aquí termina la simulación."
    ],
    "replay": "Repetir simulación",
    "simulate": "Simular",
    "checking": "Comprobando de nuevo…",
    "same": "El intento simulado ha dado el mismo resultado.",
    "open": "Abrir destino de ejemplo",
    "cenarios": [
      {
        "rotulo": "Ausencia confirmada",
        "estado": "codigo-ausente"
      },
      {
        "rotulo": "Reserva confirmada",
        "reserva": {
          "titulo": "Ruta reservada",
          "mensagem": "Esta carpeta aún no tiene un enlace registrado. Pide la dirección a quien te la envió."
        }
      },
      {
        "rotulo": "Ausencia sin confirmar",
        "estado": "ausente"
      },
      {
        "rotulo": "Código no válido",
        "estado": "rota-invalida"
      },
      {
        "rotulo": "Fallo de red",
        "estado": "rede"
      },
      {
        "rotulo": "Tiempo agotado",
        "estado": "timeout"
      },
      {
        "rotulo": "Error HTTP",
        "estado": "http"
      },
      {
        "rotulo": "Datos no válidos",
        "estado": "dados-invalidos"
      },
      {
        "rotulo": "Respuesta inesperada",
        "estado": "html"
      },
      {
        "rotulo": "Navegación bloqueada",
        "estado": "navegacao-impedida"
      }
    ]
  },
  "zh-Hans": {
    "nav": [
      "处理中",
      "错误",
      "未启用 JavaScript"
    ],
    "navLabel": "界面预览",
    "steps": [
      "正在读取地址…",
      "正在查找目标地址…",
      "正在检查代码和目标地址…",
      "正在准备跳转…",
      "目标地址已就绪。预览到此结束。"
    ],
    "replay": "重新演示",
    "simulate": "模拟情形",
    "checking": "正在重新检查…",
    "same": "本次模拟重试的结果相同。",
    "open": "打开示例目标页面",
    "cenarios": [
      {
        "rotulo": "确认不存在",
        "estado": "codigo-ausente"
      },
      {
        "rotulo": "已确认预留",
        "reserva": {
          "titulo": "路径已预留",
          "mensagem": "此文件夹尚未设置链接。请向发送者索取正确的地址。"
        }
      },
      {
        "rotulo": "无法确认",
        "estado": "ausente"
      },
      {
        "rotulo": "代码无效",
        "estado": "rota-invalida"
      },
      {
        "rotulo": "网络错误",
        "estado": "rede"
      },
      {
        "rotulo": "请求超时",
        "estado": "timeout"
      },
      {
        "rotulo": "HTTP 错误",
        "estado": "http"
      },
      {
        "rotulo": "数据无效",
        "estado": "dados-invalidos"
      },
      {
        "rotulo": "响应异常",
        "estado": "html"
      },
      {
        "rotulo": "跳转受阻",
        "estado": "navegacao-impedida"
      }
    ]
  }
} as const;
const samplePaths = ['/~BA','/guia/','/guia/','/guia//inicio','/~BA','/~BA','/~BA','/guia/inicio','/~BA','/guia/inicio'];
const retryable = new Set([2,4,5,6,8]);
type Language = keyof typeof messages;
function knownLanguage(value: string | null): value is Language {
  return value !== null && Object.hasOwn(messages, value);
}
function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error('Elemento ausente na prévia: ' + id);
  return element as T;
}
const model = document.querySelector<HTMLTemplateElement>('template[data-modelo]');
if (model) model.replaceWith(model.content);
const langMenu = byId<HTMLSelectElement>('language');
const browserOption = new Option('', 'auto');
langMenu.add(browserOption);
const params = new URLSearchParams(location.search);
const requested = params.get('lang');
langMenu.value = knownLanguage(requested) || requested === 'auto' ? requested : 'pt-BR';
const errorPage = document.body.dataset.page === 'erro';
let step = 0;
let timer: number | undefined;
let retryTimer: number | undefined;
function textosDaPrevia(lang: Language) {
  const base = catalogo[lang];
  const previa = messages[lang];
  const errors = previa.cenarios.map(cenario => {
    const texto = 'reserva' in cenario ? cenario.reserva : base.estados[cenario.estado];
    return [cenario.rotulo, texto.titulo, texto.mensagem];
  });
  return { ...previa, language: base.idioma, automatic: base.automatico, retry: base.repetir,
    loading: base.estados.processando.titulo, intro: base.estados.processando.mensagem, errors };
}
let copy: ReturnType<typeof textosDaPrevia>;

function browserLanguage(): Language {
  for (const tag of navigator.languages || [navigator.language]) {
    if (/^zh(?:-Hans|-CN|-SG|$)/i.test(tag)) return 'zh-Hans';
    if (/^en(?:-|$)/i.test(tag)) return 'en-US';
    if (/^es(?:-|$)/i.test(tag)) return 'es';
    if (/^pt(?:-|$)/i.test(tag)) return 'pt-BR';
  }
  return 'pt-BR';
}

function showStage() {
  byId('stage').textContent = copy.steps[step];
  document.querySelectorAll('.progress li').forEach((bar, i) => bar.classList.toggle('on', i <= step));
}
function replay() {
  clearInterval(timer);
  step = 0;
  showStage();
  timer = setInterval(() => {
    step++;
    showStage();
    if (step === copy.steps.length - 1) clearInterval(timer);
  }, 1300);
}
function showError() {
  clearTimeout(retryTimer);
  const scenario = document.querySelector<HTMLSelectElement>('#scenario');
  const id = scenario ? Number(scenario.value) : 2;
  const [, title, desc] = copy.errors[id];
  byId('path').textContent = samplePaths[id];
  byId('title').textContent = title;
  document.title = title + ' · Caminus';
  byId('message').textContent = desc;
  byId('notice').textContent = '';
  byId('retry').hidden = !retryable.has(id);
  byId('destination').hidden = id !== 9;
}
function localize() {
  const lang = knownLanguage(langMenu.value) ? langMenu.value : browserLanguage();
  copy = textosDaPrevia(lang);
  document.documentElement.lang = lang;
  const footer = document.querySelector('footer');
  if (footer) footer.lang = lang;
  document.querySelector('nav')?.setAttribute('aria-label', copy.navLabel);
  byId('lang-label').textContent = copy.language;
  browserOption.textContent = copy.automatic;
  document.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a, i) => {
    a.textContent = copy.nav[i];
    const target = a.href.split(/[?#]/)[0];
    a.href = target + (i === 2 ? '#' + lang : '?lang=' + langMenu.value);
  });
  if (errorPage) {
    const scenario = document.querySelector<HTMLSelectElement>('#scenario');
    if (scenario) {
      byId('scenario-label').textContent = copy.simulate;
      Array.from(scenario.options).forEach((option, i) => { option.textContent = copy.errors[i][0]; });
    }
    byId('retry').textContent = copy.retry;
    byId('destination').textContent = copy.open;
    showError();
  } else {
    byId('title').textContent = copy.loading;
    byId('message').textContent = copy.intro;
    byId('replay').textContent = copy.replay;
    document.title = copy.loading + ' · Caminus';
    showStage();
  }
}
langMenu.addEventListener('change', localize);
localize();
if (errorPage) {
  document.querySelector('#scenario')?.addEventListener('change', showError);
  byId('retry').addEventListener('click', () => {
    clearTimeout(retryTimer);
    byId('notice').textContent = copy.checking;
    retryTimer = setTimeout(() => {byId('notice').textContent = copy.same}, 700);
  });
} else {
  byId('replay').addEventListener('click', replay);
  replay();
}
