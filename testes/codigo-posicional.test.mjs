import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codificarPosicional } from '../produto/src/codigo-posicional.ts';

const digitos = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_');
const maximo = (1n << 64n) - 1n;

test('emite os dígitos posicionais do perfil inicial, inclusive nos limites', () => {
  for (const [valor, codigo] of [
    [0n, 'A'], [63n, '_'], [64n, 'BA'], [255n, 'D_'], [256n, 'EA'],
    [(1n << 54n) + 1n, 'BAAAAAAAAB'], [maximo, 'P__________'],
  ]) {
    assert.equal(codificarPosicional(valor, digitos, maximo), codigo);
  }
});

test('conta pontos de código em um alfabeto fornecido pelo perfil', () => {
  const alfabeto = ['a', '🟢'];
  assert.equal(codificarPosicional(0n, alfabeto, 0n), 'a');
  assert.equal(codificarPosicional(2n, alfabeto, 2n), '🟢a');
});

test('rejeita limites e alfabetos inválidos', () => {
  for (const alfabeto of [[], ['a'], ['a', 'a'], ['', 'a'], ['a', '🟢a']]) {
    assert.throws(() => codificarPosicional(0n, alfabeto, 1n));
  }
  assert.throws(() => codificarPosicional(-1n, digitos, maximo), RangeError);
  assert.throws(() => codificarPosicional(maximo + 1n, digitos, maximo), RangeError);
  assert.throws(() => codificarPosicional(0n, digitos, -1n), RangeError);
  assert.throws(() => codificarPosicional(1, digitos, maximo), TypeError);
});
