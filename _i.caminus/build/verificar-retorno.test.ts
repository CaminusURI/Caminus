// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLinks } from "../integracoes/links.ts";

const raiz = fileURLToPath(new URL("../", import.meta.url));
const jq = process.env.CAMINUS_JQ ?? "jq";
const item = { tipo: "pagina", id: "doc", codigo: "~a" };
const removido = { tipo: "post", id: "doc", codigo: "outra" };
const resposta = { versao: 1, resultado: "repetido", operacao: "42", publicacao: "pendente", itens: [item, removido] };

/** Executa o programa jq do próprio workflow sobre a resposta da segunda passagem. */
test("retorno da gestão só contém os códigos ativos da operação correspondente", t => {
  const texto = readFileSync(join(raiz, "integracoes/jekyll/caminus-gestao.yml"), "utf8");
  const programa = texto.match(/--slurpfile lote "\$arquivo" '([^']+)'/);
  assert.ok(programa);
  mkdirSync(join(raiz, "dist"), { recursive: true });
  const pasta = mkdtempSync(join(raiz, "dist/retorno-"));
  t.after(() => rmSync(pasta, { recursive: true, force: true }));
  const arquivo = join(pasta, "lote.json");
  const entradas = [
    { tipo: "pagina", id: "doc", acao: "sincronizar", destino: "https://editor.example" },
    { tipo: "post", id: "doc", acao: "remover" }
  ];
  writeFileSync(arquivo, JSON.stringify({ operacao: "42", itens: entradas }));
  const extrair = (r: unknown) => JSON.parse(execFileSync(jq, ["-es", "--slurpfile", "lote", arquivo, programa[1]],
    { input: JSON.stringify(r), encoding: "utf8", windowsHide: true, stdio: "pipe" }));
  const itens = extrair(resposta);
  assert.deepEqual(itens, [item]);
  const links = criarLinks({ dominios: ["c.example"], principal: "c.example", itens });
  assert.equal(links.url("doc"), "https://c.example/~a");
  assert.equal(links.url("doc", "post"), null);
  for (const erro of [{ operacao: "41" }, { resultado: "falha" }, { versao: 2 },
    { itens: [item] }, { itens: [removido, item] }, { itens: [item, item] }]) {
    assert.throws(() => extrair({ ...resposta, ...erro }));
  }
  writeFileSync(arquivo, JSON.stringify({ operacao: "42", itens: [entradas[1]] }));
  assert.deepEqual(extrair({ ...resposta, itens: [removido] }), []);
});
