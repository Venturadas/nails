/** Transformações mostradas no antes e depois. Textos livres para editar. */
import type { Esmalte, Formato } from './catalogo';
import type { IdAcabamento } from '@/lib/tres-d/acabamentos';

interface Resultado {
  id: string;
  nome: string;
  texto: string;
  formato: Formato['id'];
  acabamento: IdAcabamento;
  cor: Esmalte['id'];
}

export const resultados: readonly Resultado[] = [
  {
    id: 'alongamento',
    nome: 'Alongamento',
    texto: 'De curta e irregular para amendoada, com a mesma curva em todos os dedos.',
    formato: 'amendoada',
    acabamento: 'lisa',
    cor: 'cereja',
  },
  {
    id: 'francesinha',
    nome: 'Francesinha',
    texto: 'Ponta quadrada e a linha do sorriso na mesma altura, unha por unha.',
    formato: 'quadrada',
    acabamento: 'francesinha',
    cor: 'leite',
  },
  {
    id: 'nail-art',
    nome: 'Nail art',
    texto: 'Mármore em azul-piscina sobre formato bailarina, com os veios feitos à mão.',
    formato: 'bailarina',
    acabamento: 'marmore',
    cor: 'piscina',
  },
];
