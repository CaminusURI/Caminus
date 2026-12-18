// Aceita apenas dados simples equivalentes a um objeto JSON. Não invoca getters.
export function campos(valor: unknown, nomes: readonly string[], opcionais = false): valor is Record<string, unknown> {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) return false;
  const prototipo = Object.getPrototypeOf(valor);
  if (prototipo !== null && prototipo !== Object.prototype) return false;
  const chaves = Reflect.ownKeys(valor);
  if (!opcionais && chaves.length !== nomes.length) return false;
  return chaves.every(chave => {
    if (typeof chave !== "string" || !nomes.includes(chave)) return false;
    const campo = Object.getOwnPropertyDescriptor(valor, chave);
    return campo?.enumerable === true && Object.hasOwn(campo, "value");
  });
}

export function identificador(valor: unknown): valor is string {
  return typeof valor === "string" && valor.length > 0 && valor.trim() === valor;
}
