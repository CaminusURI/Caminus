// Interação exclusiva da prévia. Os resultados vêm de cenários locais.
const messages = {
  "pt-BR": {
    "language": "Idioma",
    "automatic": "Usar idioma do navegador",
    "nav": [
      "Processamento",
      "Erro",
      "Sem JavaScript"
    ],
    "navLabel": "Interfaces em avaliação",
    "loading": "Abrindo seu link",
    "intro": "Vamos conferir o endereço antes de abrir o destino.",
    "steps": [
      "Lendo o endereço…",
      "Procurando o destino…",
      "Conferindo o código e o destino…",
      "Preparando a navegação…",
      "Destino pronto. A simulação termina aqui."
    ],
    "replay": "Repetir simulação",
    "simulate": "Simular",
    "retry": "Tentar novamente",
    "checking": "Conferindo novamente…",
    "same": "A tentativa simulada retornou o mesmo resultado.",
    "open": "Abrir destino de exemplo",
    "errors": [
      [
        "Ausência confirmada",
        "Link não encontrado",
        "Este código não está cadastrado. Confira se o endereço foi copiado por inteiro."
      ],
      [
        "Reserva comprovada",
        "Caminho reservado",
        "Esta pasta ainda não tem um link cadastrado. Peça o endereço a quem o enviou."
      ],
      [
        "Ausência sem confirmação",
        "Link não confirmado",
        "Não conseguimos confirmar se este endereço tem um destino. Confira o link ou tente novamente."
      ],
      [
        "Código inválido",
        "Endereço inválido",
        "Há um trecho inválido neste endereço. Copie o link completo da mensagem original."
      ],
      [
        "Falha de rede",
        "Conexão interrompida",
        "A consulta não terminou. Verifique a conexão e tente novamente."
      ],
      [
        "Tempo esgotado",
        "A resposta demorou",
        "O tempo de espera terminou. Tente abrir o link novamente."
      ],
      [
        "Falha HTTP",
        "Serviço indisponível",
        "O servidor não conseguiu concluir a consulta. Tente novamente mais tarde."
      ],
      [
        "Dados inválidos",
        "Destino inválido",
        "Os dados deste link estão incompletos ou são inválidos. Peça um link corrigido."
      ],
      [
        "Resposta inesperada",
        "Resposta inesperada",
        "O serviço devolveu algo diferente dos dados do link. Tente novamente mais tarde."
      ],
      [
        "Navegação impedida",
        "Abra o destino",
        "O endereço foi validado. Use o botão para abri-lo."
      ]
    ]
  },
  "en-US": {
    "language": "Language",
    "automatic": "Use browser language",
    "nav": [
      "Loading",
      "Error",
      "No JavaScript"
    ],
    "navLabel": "Interface previews",
    "loading": "Opening your link",
    "intro": "We’ll check the address before opening its destination.",
    "steps": [
      "Reading the address…",
      "Looking up the destination…",
      "Checking the code and destination…",
      "Preparing to open the link…",
      "Destination ready. The preview ends here."
    ],
    "replay": "Replay preview",
    "simulate": "Preview",
    "retry": "Try again",
    "checking": "Checking again…",
    "same": "The simulated attempt returned the same result.",
    "open": "Open example destination",
    "errors": [
      [
        "Confirmed absence",
        "Link not found",
        "This code has no entry. Check that you copied the entire address."
      ],
      [
        "Confirmed reservation",
        "Reserved path",
        "This folder has no link yet. Ask the sender for the correct address."
      ],
      [
        "Unconfirmed absence",
        "Link not confirmed",
        "We couldn’t confirm a destination for this address. Check the link or try again."
      ],
      [
        "Invalid code",
        "Invalid address",
        "Part of this address is invalid. Copy the full link from the original message."
      ],
      [
        "Network error",
        "Connection interrupted",
        "The lookup didn’t finish. Check your connection and try again."
      ],
      [
        "Timeout",
        "The request timed out",
        "The response took too long. Try opening the link again."
      ],
      [
        "HTTP error",
        "Service unavailable",
        "The server couldn’t complete the request. Try again later."
      ],
      [
        "Invalid data",
        "Invalid destination",
        "The link data is incomplete or invalid. Ask the sender for a corrected link."
      ],
      [
        "Unexpected response",
        "Unexpected response",
        "The service returned something other than the link data. Try again later."
      ],
      [
        "Navigation blocked",
        "Open the destination",
        "The address was validated. Use the button to open it."
      ]
    ]
  },
  "es": {
    "language": "Idioma",
    "automatic": "Usar el idioma del navegador",
    "nav": [
      "En curso",
      "Error",
      "Sin JavaScript"
    ],
    "navLabel": "Vistas previas",
    "loading": "Abriendo tu enlace",
    "intro": "Comprobaremos la dirección antes de abrir el destino.",
    "steps": [
      "Leyendo la dirección…",
      "Buscando el destino…",
      "Comprobando el código y el destino…",
      "Preparando la navegación…",
      "Destino listo. Aquí termina la simulación."
    ],
    "replay": "Repetir simulación",
    "simulate": "Simular",
    "retry": "Volver a intentar",
    "checking": "Comprobando de nuevo…",
    "same": "El intento simulado ha dado el mismo resultado.",
    "open": "Abrir destino de ejemplo",
    "errors": [
      [
        "Ausencia confirmada",
        "Enlace no encontrado",
        "Este código no está registrado. Comprueba que has copiado toda la dirección."
      ],
      [
        "Reserva confirmada",
        "Ruta reservada",
        "Esta carpeta aún no tiene un enlace registrado. Pide la dirección a quien te la envió."
      ],
      [
        "Ausencia sin confirmar",
        "Enlace sin confirmar",
        "No hemos podido confirmar el destino de esta dirección. Comprueba el enlace o inténtalo otra vez."
      ],
      [
        "Código no válido",
        "Dirección no válida",
        "Una parte de esta dirección no es válida. Copia el enlace completo del mensaje original."
      ],
      [
        "Fallo de red",
        "Conexión interrumpida",
        "La consulta no se completó. Comprueba tu conexión y vuelve a intentarlo."
      ],
      [
        "Tiempo agotado",
        "Se agotó el tiempo",
        "La respuesta tardó demasiado. Intenta abrir el enlace de nuevo."
      ],
      [
        "Error HTTP",
        "Servicio no disponible",
        "El servidor no pudo completar la consulta. Inténtalo más tarde."
      ],
      [
        "Datos no válidos",
        "Destino no válido",
        "Los datos del enlace son incompletos o no son válidos. Pide un enlace corregido."
      ],
      [
        "Respuesta inesperada",
        "Respuesta inesperada",
        "El servicio devolvió algo distinto de los datos del enlace. Inténtalo más tarde."
      ],
      [
        "Navegación bloqueada",
        "Abre el destino",
        "La dirección está validada. Usa el botón para abrirla."
      ]
    ]
  },
  "zh-Hans": {
    "language": "语言",
    "automatic": "使用浏览器语言",
    "nav": [
      "处理中",
      "错误",
      "未启用 JavaScript"
    ],
    "navLabel": "界面预览",
    "loading": "正在打开链接",
    "intro": "打开目标页面前，我们会先检查地址。",
    "steps": [
      "正在读取地址…",
      "正在查找目标地址…",
      "正在检查代码和目标地址…",
      "正在准备跳转…",
      "目标地址已就绪。预览到此结束。"
    ],
    "replay": "重新演示",
    "simulate": "模拟情形",
    "retry": "重试",
    "checking": "正在重新检查…",
    "same": "本次模拟重试的结果相同。",
    "open": "打开示例目标页面",
    "errors": [
      [
        "确认不存在",
        "未找到链接",
        "此代码尚未登记。请检查是否复制了完整的地址。"
      ],
      [
        "已确认预留",
        "路径已预留",
        "此文件夹尚未设置链接。请向发送者索取正确的地址。"
      ],
      [
        "无法确认",
        "无法确认链接",
        "无法确认此地址是否有对应的目标页面。请检查链接或重试。"
      ],
      [
        "代码无效",
        "地址无效",
        "此地址中有无效的部分。请从原消息中复制完整链接。"
      ],
      [
        "网络错误",
        "连接中断",
        "查询未完成。请检查网络连接后重试。"
      ],
      [
        "请求超时",
        "请求超时",
        "等待响应的时间过长。请重新打开链接。"
      ],
      [
        "HTTP 错误",
        "服务暂不可用",
        "服务器未能完成查询。请稍后重试。"
      ],
      [
        "数据无效",
        "目标地址无效",
        "链接数据不完整或无效。请向发送者索取正确链接。"
      ],
      [
        "响应异常",
        "响应异常",
        "服务返回的内容不是预期的链接数据。请稍后重试。"
      ],
      [
        "跳转受阻",
        "打开目标页面",
        "地址已通过验证。请使用按钮打开页面。"
      ]
    ]
  }
};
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
let copy: typeof messages[Language];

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
  copy = messages[lang];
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
