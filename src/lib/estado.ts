/**
 * ESTADO COMPARTILHADO
 * Guarda a unha que a visitante está montando. Início, catálogo, resultados e
 * agendamento leem o mesmo lugar, por isso a escolha acompanha a página toda.
 */
import type { Esmalte, Formato, Modelo } from '@/data/catalogo';

export interface Escolha {
  cor: Esmalte['id'];
  formato: Formato['id'];
  modelo: Modelo['id'];
}

type Ouvinte = (atual: Escolha, anterior: Escolha) => void;

let escolha: Escolha = { cor: 'cereja', formato: 'amendoada', modelo: 'francesinha' };
const ouvintes = new Set<Ouvinte>();

export const lerEscolha = (): Escolha => escolha;

/** Atualiza só os campos enviados e avisa quem estiver ouvindo. */
export function definirEscolha(mudanca: Partial<Escolha>): void {
  const anterior = escolha;
  escolha = { ...escolha, ...mudanca };
  ouvintes.forEach((avisar) => avisar(escolha, anterior));
}

export function aoMudarEscolha(ouvinte: Ouvinte): void {
  ouvintes.add(ouvinte);
}
