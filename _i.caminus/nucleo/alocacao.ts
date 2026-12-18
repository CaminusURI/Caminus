import perfil from "../config/caminus.json" with { type: "json" };
import { codificarPosicional } from "../produto/src/codigo-posicional.ts";

/**
 * Aloca um novo código único a partir de um valor inicial, considerando códigos ocupados.
 * @param proximo - Valor decimal canônico não negativo (string), representa o próximo candidato.
 * @param ocupados - Lista de códigos já ocupados (nomes reais de primeiro nível).
 * @returns Objeto com código alocado, próximo candidato e lacunas detectadas.
 * @throws {TypeError} Se `proximo` não for string decimal canônico não negativo.
 * @throws {Error} Se o espaço de códigos estiver esgotado.
 */
export function alocar(
  proximo: string,
  ocupados: readonly string[]
): { codigo: string; proximo: string; lacunas: Array<{ codigo: string; motivo: "ocupado-na-raiz" }> } {
  // Validação de `proximo`: deve ser string decimal canônico não negativo
  if (typeof proximo !== "string") {
    throw new TypeError("proximo deve ser string.");
  }

  // Regex para decimal canônico não negativo (sem zeros à esquerda, exceto "0")
  const regexDecimal = /^(0|[1-9][0-9]*)$/;
  if (!regexDecimal.test(proximo)) {
    throw new TypeError("proximo deve ser string decimal canônica não negativa (sem zeros à esquerda).");
  }

  // Converter para bigint
  const valorInicial = BigInt(proximo);
  const { prefixo, alfabeto, maximo } = perfil.banco;
  const limite = BigInt(maximo);

  // Validar alfabeto e limite
  if (typeof alfabeto !== "string" || alfabeto.length < 2) {
    throw new Error("Alfabeto inválido no perfil.");
  }
  if (limite < 0n) {
    throw new Error("Máximo inválido no perfil.");
  }

  // Converter alfabeto para array
  const alfabetoArray = Array.from(alfabeto);

  // Normalizar ocupados para comparação (toLowerCase)
  const ocupadosNormalizados = new Set(ocupados.map(c => c.toLowerCase()));

  const lacunas: Array<{ codigo: string; motivo: "ocupado-na-raiz" }> = [];
  let candidato = valorInicial;

  // Buscar o primeiro código livre
  while (candidato <= limite) {
    // Gerar código completo
    const codigoGerado = prefixo + codificarPosicional(candidato, alfabetoArray, limite);

    // Verificar colisão com ocupados (comparação case-insensitive)
    const colisao = ocupadosNormalizados.has(codigoGerado.toLowerCase());

    if (colisao) {
      // Registrar lacuna com grafia gerada
      lacunas.push({
        codigo: codigoGerado,
        motivo: "ocupado-na-raiz"
      });
      candidato++;
    } else {
      // Código livre encontrado
      const proximoValor = String(candidato + 1n);
      return {
        codigo: codigoGerado,
        proximo: proximoValor,
        lacunas
      };
    }
  }

  // Espaço esgotado
  throw new Error("Espaço de códigos esgotado.");
}
