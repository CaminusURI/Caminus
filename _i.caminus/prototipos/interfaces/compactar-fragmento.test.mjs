import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFragment, serialize } from 'parse5';
import { compactarFragmento } from './compactar-fragmento.mjs';

function compactado(html) {
  const raiz = parseFragment(html);
  compactarFragmento(raiz);
  return serialize(raiz);
}

test('retira comentários e indentação da arte sem alterar suas células', () => {
  const entrada = '<div class="matrix">\n  <i></i><!-- segunda célula -->\n  <i></i>\n</div>';
  assert.equal(compactado(entrada), '<div class="matrix"><i></i><i></i></div>');
});

test('preserva palavras separadas, espaço inquebrável e texto pré-formatado', () => {
  const html = '<p><strong>Ative.</strong> Caminus&nbsp;continua.</p><pre>a\n  b</pre>';
  assert.equal(compactado(html), html);
});
