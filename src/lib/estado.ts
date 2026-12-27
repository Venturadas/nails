/**
 * ESTADO COMPARTILHADO
 * Guarda o modelo e a cor escolhidos. A prévia em 3D e o pedido do WhatsApp leem
 * o mesmo lugar, por isso estão sempre de acordo.
 */
import type { Esmalte, Modelo } from '@/data/catalogo';

export interface Escolha {
  modelo: Modelo['id'];
  cor: Esmalte['id'];
}

type Ouvinte = (atual: Escolha) => void;

let escolha: Escolha = { modelo: 'francesinha', cor: 'branco' };
const ouvintes = new Set<Ouvinte>();

export const lerEscolha = (): Escolha => escolha;

/** Atualiza só os campos enviados e avisa quem estiver ouvindo. */
export function definirEscolha(mudanca: Partial<Escolha>): void {
  escolha = { ...escolha, ...mudanca };
  ouvintes.forEach((avisar) => avisar(escolha));
}

export function aoMudarEscolha(ouvinte: Ouvinte): void {
  ouvintes.add(ouvinte);
}
