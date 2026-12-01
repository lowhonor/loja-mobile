// Paleta e formatação de moeda do tema "Mercador"
export const CORES = {
  fundo: '#14101C',
  painel: '#241B33',
  borda: '#3D2E57',
  roxo: '#6D3FA0',
  dourado: '#D4AF37',
  texto: '#F2EBDD',
  textoSuave: '#B3A8C4',
  erro: '#FF6B6B',
};

export const formatarPreco = (valor: number): string =>
  `${Math.round(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ptas`;
