/**
 * DADOS DO CATÁLOGO
 * Lista de esmaltes, formatos e modelos. O HTML e as cenas 3D leem daqui,
 * então incluir uma cor nova é só acrescentar uma linha em `esmaltes`.
 */

export const esmaltes = [
  // `letra` é a cor do desenho que contrasta com o esmalte (usada no início).
  { id: 'cereja', nome: 'Cereja', cor: '#B5122E', letra: '#FFE3E0' },
  { id: 'goiaba', nome: 'Goiaba', cor: '#F2677A', letra: '#5C0F2B' },
  { id: 'manteiga', nome: 'Manteiga', cor: '#F4D77E', letra: '#B5122E' },
  { id: 'pistache', nome: 'Pistache', cor: '#A8BF7A', letra: '#38431A' },
  { id: 'piscina', nome: 'Piscina', cor: '#4A97C6', letra: '#FFF1C9' },
  { id: 'vinho', nome: 'Vinho', cor: '#5C0F2B', letra: '#F5B8C0' },
  { id: 'cafe', nome: 'Café', cor: '#4E2E24', letra: '#F2C7A0' },
  { id: 'leite', nome: 'Leite', cor: '#F8F1EC', letra: '#B5122E' },
] as const;

export const formatos = [
  { id: 'quadrada', nome: 'Quadrada', comprimento: 1.7 },
  { id: 'oval', nome: 'Oval', comprimento: 1.75 },
  { id: 'amendoada', nome: 'Amendoada', comprimento: 1.95 },
  { id: 'bailarina', nome: 'Bailarina', comprimento: 2.1 },
  { id: 'stiletto', nome: 'Stiletto', comprimento: 2.3 },
] as const;

export const modelos = [
  { id: 'francesinha', nome: 'Francesinha', texto: 'Base rosada e a ponta na cor que você escolher.' },
  { id: 'olho-de-gato', nome: 'Olho de gato', texto: 'Esmalte magnético. Gire a mão e a faixa de luz anda junto.' },
  { id: 'cromada', nome: 'Cromada', texto: 'Pó espelhado polido sobre a cor, com reflexo de metal.' },
  { id: 'aura', nome: 'Aura', texto: 'Cor esfumada do centro para as bordas, sem linha marcada.' },
  { id: 'marmore', nome: 'Mármore', texto: 'Veios finos feitos à mão sobre base leitosa.' },
  { id: 'tartaruga', nome: 'Tartaruga', texto: 'Manchas escuras em camadas, como armação de óculos.' },
  { id: 'glitter', nome: 'Glitter', texto: 'Flocos encapsulados que piscam conforme o ângulo.' },
  { id: 'perolas', nome: 'Pérolas', texto: 'Cor lisa com pérolas em relevo acompanhando a cutícula.' },
] as const;

export type Esmalte = (typeof esmaltes)[number];
export type Formato = (typeof formatos)[number];
export type Modelo = (typeof modelos)[number];

/** Procura pelo id; se não achar, devolve o primeiro item para nunca quebrar a tela. */
export function buscar<T extends { id: string }>(lista: readonly T[], id: string): T {
  return lista.find((item) => item.id === id) ?? lista[0];
}
