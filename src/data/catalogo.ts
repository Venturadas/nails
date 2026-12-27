/**
 * DADOS DO CATÁLOGO
 * Lista de esmaltes, formatos e modelos. O HTML e as cenas 3D leem daqui,
 * então incluir uma cor nova é só acrescentar uma linha em `esmaltes`.
 */

export const esmaltes = [
  { id: 'cereja', nome: 'Cereja', cor: '#B5122E' },
  { id: 'goiaba', nome: 'Goiaba', cor: '#F2677A' },
  { id: 'manteiga', nome: 'Manteiga', cor: '#F4D77E' },
  { id: 'pistache', nome: 'Pistache', cor: '#A8BF7A' },
  { id: 'piscina', nome: 'Piscina', cor: '#4A97C6' },
  { id: 'vinho', nome: 'Vinho', cor: '#5C0F2B' },
  { id: 'cafe', nome: 'Café', cor: '#4E2E24' },
  { id: 'leite', nome: 'Leite', cor: '#F8F1EC' },
] as const;

export const formatos = [
  { id: 'quadrada', nome: 'Quadrada', comprimento: 1.7 },
  { id: 'oval', nome: 'Oval', comprimento: 1.75 },
  { id: 'amendoada', nome: 'Amendoada', comprimento: 1.95 },
  { id: 'bailarina', nome: 'Bailarina', comprimento: 2.1 },
  { id: 'stiletto', nome: 'Stiletto', comprimento: 2.3 },
] as const;

export const modelos = [
  { id: 'francesinha', nome: 'Francesinha' },
  { id: 'olho-de-gato', nome: 'Olho de gato' },
  { id: 'cromada', nome: 'Cromada' },
  { id: 'aura', nome: 'Aura' },
  { id: 'marmore', nome: 'Mármore' },
  { id: 'tartaruga', nome: 'Tartaruga' },
  { id: 'glitter', nome: 'Glitter' },
  { id: 'perolas', nome: 'Pérolas' },
] as const;

export type Esmalte = (typeof esmaltes)[number];
export type Formato = (typeof formatos)[number];
export type Modelo = (typeof modelos)[number];

/** Procura pelo id; se não achar, devolve o primeiro item para nunca quebrar a tela. */
export function buscar<T extends { id: string }>(lista: readonly T[], id: string): T {
  return lista.find((item) => item.id === id) ?? lista[0];
}
