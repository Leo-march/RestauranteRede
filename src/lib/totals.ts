export function calcularTotalCentavos(itens: Array<{ quantidade: number; preco_unitario_centavos: number }>): number {
  return itens.reduce((total, item) => total + item.quantidade * item.preco_unitario_centavos, 0);
}
