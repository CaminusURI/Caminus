// Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../LICENSE.md)
// https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
import { test } from "node:test";
import assert from "node:assert/strict";
import { criarLinks } from "../integracoes/links.ts";
import { linksAstro, prepararAstro } from "../integracoes/astro/preparar.ts";
import { compilarEleventy } from "../integracoes/compilar-eleventy.ts";
import { planejarComplementos, proximaVersao, versaoEstavel } from "./plano-release.ts";
import { lerReleaseAnterior } from "./release-anterior.ts";

const config = {
  dominios: ["go.example", "C.Example"], principal: "c.example",
  itens: [{ tipo: "pagina", id: "á", codigo: "~A" }, { tipo: "post", id: "á", codigo: "a-b/c_2" }]
};

test("consulta por identidade, principal fora da primeira posição, seleção e isolamento", () => {
  const entrada = structuredClone(config);
  const links = criarLinks(entrada);
  entrada.itens[0].codigo = "~B";
  entrada.dominios.push("outro.example");
  assert.equal(links.codigo("á"), "~A");
  assert.equal(links.url("á"), "https://c.example/~A");
  assert.equal(links.url("á", "post", "GO.EXAMPLE"), "https://go.example/a-b/c_2");
  assert.equal(links.codigo("á", "post"), "a-b/c_2");
  assert.equal(links.url("novo"), null);
  assert.equal(links.codigo("novo"), null);
  assert.throws(() => links.url("novo", "pagina", "outro.example"));
  assert.throws(() => links.codigo(""));
  assert.deepEqual(links.exportar(), linksAstro(config).exportar());
  assert.equal(criarLinks({ ...config, itens: [] }).codigo("á"), null);
  assert.equal(criarLinks({ ...config, principal: "go.example" }).url("á"), "https://go.example/~A");
  assert.equal(links.url("á"), "https://c.example/~A");
});

test("recusa configurações ambíguas, códigos repetidos e getters sem executá-los", () => {
  const a = config.itens[0];
  const trap = [a];
  let leituras = 0;
  Object.defineProperty(trap, 0, {get() { leituras++; return a; }});
  for (const invalida of [null, [], {}, { ...config, x: 1 }, { ...config, dominios: [] },
    { ...config, dominios: ["C.example", "c.example"] }, { ...config, principal: "externo.example" },
    { ...config, itens: [a, { ...a, codigo: "~B" }] }, { ...config, itens: [a, { ...a, tipo: "post" }] },
    ...[null, trap, Array(1), [null], [{ ...a, id: 1 }], [{ ...a, tipo: " " }], [{ ...a, destino: "x" }]]
      .map(itens => ({ ...config, itens }))]) assert.throws(() => criarLinks(invalida));
  assert.equal(leituras, 0);
});

for (const d of ["", " ", ".", "a", "a..b", "a.b.", "a.b/", "a.b:80", "a.b@c.d", "http://a.b",
  "//a.b", "a.b?", "a.b#", "a.b\\", "a.b\n", "a.b%2f", "a_b.c", "a.-b", "a-.b", "127.0.0.1",
  "a".repeat(64) + ".com", "a.".repeat(126) + "com", "例.com", "a.xn--", "a.0xff", null, 42]) {
  test("recusa domínio " + JSON.stringify(d), () => {
    assert.throws(() => criarLinks({ dominios: [d], principal: d, itens: [] }));
    assert.throws(() => criarLinks(config).url("á", "pagina", d as string));
  });
}
for (const codigo of ["", " ", "/a", "a/", "a//b", "A", "á", "a/../b", "a.b", "a?b", "a#b",
  "a\\b", "a%2fb", "//externo.example", "_i.s", "con", "a/b/c/d/e", "a".repeat(33), "~", "~AA",
  "~a/b", "~a/", "~a!", "~___________", null, 1]) {
  test("recusa código " + JSON.stringify(codigo), () => {
    assert.throws(() => criarLinks({ ...config, itens: [{ ...config.itens[0], codigo }] }));
  });
}

test("todos os dígitos do banco, limites de rota e identidades que contêm separadores", () => {
  const codigos = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"].map(c => "~" + c);
  codigos.push("~P__________", Array(4).fill("a".repeat(32)).join("/"), "constructor", "a/b");
  const itens = codigos.map((codigo, i) => ({ codigo, tipo: "a/b", id: String(i) }));
  itens.push({ codigo: "a", tipo: "a", id: "b/1" });
  const links = criarLinks({ ...config, itens });
  for (const {tipo, id, codigo} of itens) {
    assert.equal(links.codigo(id, tipo), codigo);
    assert.equal(links.url(id, tipo), "https://c.example/" + codigo);
  }
});

test("falha antes de invocar geradores com configuração divergente", async () => {
  let builds = 0;
  const construir = async () => { builds++; };
  const env = { GITHUB_SHA: "a".repeat(40), GITHUB_RUN_ID: "12", CAMINUS_DIRETORIO: process.cwd() };
  await assert.rejects(compilarEleventy(construir, "https://editor.example", [], env, {}));
  await assert.rejects(prepararAstro(construir, () => ({}), env, {}));
  assert.equal(builds, 0);
});

test("SemVer estável, sem arredondamento, inclusive depois da série zero", () => {
  for (const base of ["0.2.3", "1.0.0", "82.999.25", "1000000000000000000000.2.6"]) {
    const [a, b, c] = base.split(".").map(BigInt);
    assert.equal(proximaVersao(base, "major"), [a+1n,0,0].join("."));
    assert.equal(proximaVersao(base, "minor"), [a,b+1n,0].join("."));
    assert.equal(proximaVersao(base, "patch"), [a,b,c+1n].join("."));
    const assets = ["caminus-", "caminus-docs-", "caminus-jekyll-"].map(p => ({
      name: p + base + ".zip", digest: "sha256:" + "a".repeat(64), state: "uploaded", size: 1
    }));
    const release = { draft: false, prerelease: false, tag_name: "v" + base, assets };
    assert.deepEqual(lerReleaseAnterior(release), { versao: base, publicadas: ["jekyll"] });
    assert.throws(() => lerReleaseAnterior({ ...release, prerelease: true }));
    assert.throws(() => lerReleaseAnterior({ ...release, assets: assets.slice(1) }));
  }
  for (const v of ["", "v1.0.0", "0.01.2", "01.0.0", "1.0.00", "1.2", "1.0.0-rc.1", "1.2.3+meta", "1.2.3\n"]) {
    assert.equal(versaoEstavel(v), false);
    assert.throws(() => proximaVersao(v, "minor"));
  }
});

test("aceite, preservação dos pacotes e versão são verificações independentes", () => {
  const j = ["jekyll"], e = [...j, "eleventy"];
  assert.deepEqual(planejarComplementos("0.2.3","0.3.0",j,j,false), ["docs", ...j]);
  assert.deepEqual(planejarComplementos("0.3.0","0.4.0",j,e,false), ["docs", ...e]);
  assert.deepEqual(planejarComplementos("1.2.3","2.0.0",j,j,false,false,false,"major"), ["docs", ...j]);
  for (const seg of [true, false]) {
    assert.deepEqual(planejarComplementos("1.2.3","1.2.4",j,j,false,seg,!seg), ["docs", ...j]);
    assert.throws(() => planejarComplementos("1.2.3","1.2.4",j,e,false,seg,!seg));
  }
  assert.throws(() => planejarComplementos("0.2.3","0.3.0",j,j,true));
  assert.throws(() => planejarComplementos("0.2.3","0.2.4",j,j,false));
  for (const ids of [[],["astro"],[...j,"jekyll"],[...e,"astro"],[...j,"desconhecida"]])
    assert.throws(() => planejarComplementos("0.2.3","0.3.0",j,ids,false));
});
