import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { deflateSync } from 'node:zlib';
import { deflate } from 'pako';

const navegador = process.argv[2];
if (!navegador) throw new Error('Informe o executável do Chrome ou Edge.');
const html = await readFile(process.argv[3] ?? new URL('../../dist/produto/404.html', import.meta.url));
const executar = promisify(execFile);
const dados = new Map();
const ensaioStreams = await readFile(new URL('streams.html', import.meta.url));
dados.set('/legado.zlib', deflate('Caminus · ação'));
const pedidos = [];
// O dump do DOM aguarda o evento load. Mantenha a imagem da página de ensaio
// pendente até o JavaScript terminar de verificar os streams assíncronos.
const streamsConcluidos = Promise.withResolvers();
const servidor = createServer((req, res) => {
  pedidos.push([req.method, req.url]);
  if (dados.has(req.url)) res.writeHead(200, { 'Content-Type': 'application/octet-stream' }).end(dados.get(req.url));
  else if (req.url === '/streams.html') res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(ensaioStreams);
  else if (req.url === '/aguardar-streams') streamsConcluidos.promise.then(() => res.writeHead(204).end());
  else if (req.url === '/streams-concluido' && req.method === 'POST') {
    streamsConcluidos.resolve();
    res.writeHead(204).end();
  }
  else if (req.url.startsWith('/destino.html?')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end('<p>Destino confirmado</p>');
  } else res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
});
servidor.listen(0, '127.0.0.1');
await once(servidor, 'listening');
const origem = 'http://127.0.0.1:' + servidor.address().port;
const perfil = await mkdtemp(join(tmpdir(), 'caminus-navegador-'));
try {
  async function abrir(rota) {
    const { stdout } = await executar(navegador, [
      '--headless', '--disable-background-networking', '--no-first-run', '--no-default-browser-check',
      '--user-data-dir=' + perfil, '--dump-dom', '--virtual-time-budget=3000', origem + rota,
    ], { windowsHide: true, timeout: 60000, maxBuffer: 1024 * 1024 });
    return stdout;
  }
  for (const [codigo, rota, arquivo] of [
    ['~A', '/~A', '/_i.s/p1/0/0.json'],
    ['guia/inicio', '/guia/inicio/', '/guia/inicio/data.json'],
  ]) {
    const alvo = '/destino.html?origem=' + encodeURIComponent(codigo);
    const json = JSON.stringify(['to.jcem', 1, 1, [[codigo, origem + alvo]]]);
    dados.set(arquivo, codigo === '~A' ? deflateSync(json) : Buffer.from(json));
    pedidos.length = 0;
    const stdout = await abrir(rota);
    assert.ok(stdout.includes('<p>Destino confirmado</p>'), rota + ': ' + stdout.match(/<title>(.*?)<\/title>/)?.[1]);
    assert.deepEqual(pedidos.filter(([, url]) => url !== '/favicon.ico'), [
      ['GET', rota], ['GET', arquivo], ['GET', alvo],
    ]);
    console.log(rota + ' → ' + alvo + ' (um GET de dados)');
  }
  const streams = await abrir('/streams.html');
  assert.equal(streams.match(/<output>(.*?)<\/output>/)?.[1], 'Validado');
  console.log('Compression Streams: zlib nativo e legado, integridade, entradas vazias e limite verificados.');
} finally {
  servidor.close();
  servidor.closeAllConnections();
  await rm(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
