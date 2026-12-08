import perfil from '../config/caminus.json';
import { classificarRota } from '../produto/src/rotas.ts';

// Mantém os favoritos da apresentação anterior, inclusive as âncoras dos guias.
if (document.documentElement.hasAttribute('data-entrada-anterior')) {
  const destino = new URL('../', location.href);
  destino.search = location.search;
  destino.hash = location.hash;
  location.replace(destino.href);
} else {
  const formulario = document.querySelector<HTMLFormElement>('#abrir-codigo');
  const campo = document.querySelector<HTMLInputElement>('#codigo');
  if (formulario && campo) {
    formulario.hidden = false;
    campo.addEventListener('input', () => campo.setCustomValidity(''));
    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      const valor = campo.value.trim();
      const caminho = valor.startsWith('/') ? valor : '/' + valor;
      if (!classificarRota(caminho, perfil)) {
        campo.setCustomValidity('Informe apenas o código curto, com ou sem a barra inicial.');
        campo.reportValidity();
        return;
      }
      location.assign(new URL(caminho, location.origin).href);
    });
  }
}
