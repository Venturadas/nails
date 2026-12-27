/** Transformações mostradas no antes e depois. */
import type { Esmalte, Formato } from './catalogo';
import type { IdAcabamento } from '@/lib/tres-d/acabamentos';

interface Resultado {
  id: string;
  nome: string;
  formato: Formato['id'];
  acabamento: IdAcabamento;
  cor: Esmalte['id'];
}

export const resultados: readonly Resultado[] = [
  {
    id: 'alongamento',
    nome: 'Alongamento',
    formato: 'amendoada',
    acabamento: 'lisa',
    cor: 'cereja',
  },
  {
    id: 'francesinha',
    nome: 'Francesinha',
    formato: 'quadrada',
    acabamento: 'francesinha',
    cor: 'leite',
  },
  {
    id: 'nail-art',
    nome: 'Unha decorada',
    formato: 'bailarina',
    acabamento: 'marmore',
    cor: 'piscina',
  },
];
