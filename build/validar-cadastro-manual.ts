import { lerDestinoManual, type PerfilDadosLiterais } from '../produto/src/dados-manual.ts';
import { interpretarJsonPublico } from '../produto/src/json-publico.ts';
import { classificarRota, type PerfilRotas } from '../produto/src/rotas.ts';

export type PerfilCadastroManual = PerfilRotas & {
  dados: PerfilDadosLiterais & { limiteBuildBytes: number };
};

/** Confere o caminho desde a raiz manual e lê o mesmo envelope literal aceito pela 404. */
export function validarCadastroManual(
  relativo: string, bytes: Uint8Array, perfil: PerfilCadastroManual,
): [string, string] {
  const sufixo = '/' + perfil.manual.arquivo;
  if (!relativo.endsWith(sufixo)) throw new TypeError('Nome de arquivo inválido: ' + relativo);
  const codigo = relativo.slice(0, -sufixo.length);
  const rota = classificarRota('/' + codigo, { ...perfil, basePublica: '/' });
  if (rota?.modalidade !== 'manual' || rota.arquivo !== '/' + relativo) {
    throw new TypeError('Caminho de cadastro manual inválido: ' + relativo);
  }
  const limite = perfil.dados.limiteBuildBytes;
  if (!Number.isSafeInteger(limite) || limite < 1) throw new RangeError('Limite de build inválido.');
  if (bytes.byteLength > limite) throw new RangeError('Cadastro excede o limite de bytes: ' + relativo);
  const dado = interpretarJsonPublico(bytes, null);
  return [codigo, lerDestinoManual(dado, codigo, perfil.dados)];
}
