/**
 * DADOS DOS MODELOS
 * O HTML e a prévia em 3D leem daqui. Cada modelo já vem com o formato e a cor
 * em que fica mais bonito; a cliente só troca a cor se quiser.
 */
export const esmaltes = [
  { id: 'rosa', nome: 'Rosa', cor: '#E5A3A8' },
  { id: 'nude', nome: 'Nude', cor: '#DDB4A3' },
  { id: 'branco', nome: 'Branco', cor: '#F8EFEB' },
  { id: 'vermelho', nome: 'Vermelho', cor: '#B5122E' },
  { id: 'vinho', nome: 'Vinho', cor: '#6E1A35' },
  { id: 'lilas', nome: 'Lilás', cor: '#BBA3CF' },
  { id: 'azul', nome: 'Azul', cor: '#8FB3D1' },
] as const;

export const modelos = [
  { id: 'francesinha', nome: 'Francesinha', formato: 'amendoada', cor: 'branco' },
  { id: 'classica', nome: 'Clássica', formato: 'oval', cor: 'rosa' },
  { id: 'aura', nome: 'Aura', formato: 'amendoada', cor: 'rosa' },
  { id: 'cromada', nome: 'Cromada', formato: 'bailarina', cor: 'rosa' },
  { id: 'perolas', nome: 'Pérolas', formato: 'oval', cor: 'nude' },
  { id: 'glitter', nome: 'Glitter', formato: 'bailarina', cor: 'nude' },
  { id: 'marmore', nome: 'Mármore', formato: 'quadrada', cor: 'nude' },
  { id: 'olho-de-gato', nome: 'Olho de gato', formato: 'stiletto', cor: 'vinho' },
] as const;

export type Esmalte = (typeof esmaltes)[number];
export type Modelo = (typeof modelos)[number];

/** Procura pelo id; se não achar, devolve o primeiro item para nunca quebrar a tela. */
export function buscar<T extends { id: string }>(lista: readonly T[], id: string): T {
  return lista.find((item) => item.id === id) ?? lista[0];
}
