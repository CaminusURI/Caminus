import assert from 'node:assert/strict';
import { test } from 'node:test';
import { despacharPages } from '../build/publicar-pages.ts';

const revisao = '0123456789abcdef0123456789abcdef01234567';

test('despacha a revisão explícita uma vez e devolve o ID fornecido pelo GitHub', async () => {
  const chamadas = [];
  const id = await despacharPages(revisao, 'main', async args => {
    chamadas.push(args);
    return '{"workflow_run_id":42}';
  });
  assert.equal(id, 42);
  assert.equal(chamadas.length, 1);
  assert.ok(chamadas[0].includes('repos/{owner}/{repo}/actions/workflows/publicar.yml/dispatches'));
  assert.ok(chamadas[0].includes('ref=main'));
  assert.ok(chamadas[0].includes('inputs[revisao]=' + revisao));
});

test('recusa revisão inválida antes da rede e resposta sem identificador após o despacho', async () => {
  let chamadas = 0;
  const gh = async () => { chamadas++; return '{}'; };
  await assert.rejects(despacharPages('HEAD', 'main', gh));
  assert.equal(chamadas, 0);
  await assert.rejects(despacharPages(revisao, 'main', gh));
  assert.equal(chamadas, 1);
});
