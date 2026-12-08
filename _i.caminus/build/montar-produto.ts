import { montarProdutoConfigurado } from './montar-resolvedor.ts';

const [estagio, ...demais] = process.argv.slice(2);
if (!estagio || demais.length) throw new Error('Uso: montar-produto <diretório de estágio vazio>');
await montarProdutoConfigurado(estagio);
