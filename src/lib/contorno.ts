/**
 * CONTORNO DA UNHA
 * Uma única função matemática descreve a silhueta de cada formato. Ela alimenta
 * tanto a malha 3D quanto os ícones em SVG, então os dois sempre combinam.
 */
import type { Formato } from '@/data/catalogo';

export type IdFormato = Formato['id'] | 'natural';

export const comprimentos: Record<IdFormato, number> = {
  natural: 1.12,
  quadrada: 1.7,
  oval: 1.75,
  amendoada: 1.95,
  bailarina: 2.1,
  stiletto: 2.3,
};

/** Como a ponta afina. `t` vai de 0 (início da ponta) a 1 (extremidade). */
const pontas: Record<IdFormato, { inicio: number; largura: (t: number) => number }> = {
  natural: { inicio: 0.55, largura: (t) => (1 - t ** 2.6) ** 0.5 },
  quadrada: { inicio: 0.4, largura: (t) => (1 - 0.06 * t) * (1 - t ** 22) ** 0.5 },
  oval: { inicio: 0.48, largura: (t) => (1 - t ** 2.2) ** 0.5 },
  amendoada: { inicio: 0.3, largura: (t) => (1 - t ** 1.9) ** 0.72 },
  bailarina: { inicio: 0.32, largura: (t) => (1 - 0.46 * t ** 1.2) * (1 - t ** 24) ** 0.5 },
  stiletto: { inicio: 0.24, largura: (t) => (1 - t ** 1.45) ** 0.95 },
};

/** Largura relativa (0 a 1) na altura `s`, de 0 (cutícula) a 1 (ponta). */
export function larguraEm(formato: IdFormato, s: number): number {
  const cuticula = 0.44 / comprimentos[formato];
  if (s < cuticula) return Math.sqrt(Math.max(0, 1 - (1 - s / cuticula) ** 2));

  const { inicio, largura } = pontas[formato];
  if (s <= inicio) return 1;
  return largura(Math.min(1, (s - inicio) / (1 - inicio)));
}

/** Caminho SVG da silhueta, com largura 100 e a ponta para cima. */
export function caminhoSvg(formato: IdFormato, passos = 48): string {
  const altura = comprimentos[formato] * 100;
  const direita: string[] = [];
  const esquerda: string[] = [];

  for (let i = 0; i <= passos; i++) {
    // O cosseno concentra pontos nas extremidades, onde a curva é mais fechada.
    const s = (1 - Math.cos((Math.PI * i) / passos)) / 2;
    const meia = larguraEm(formato, s) * 50;
    const y = (altura * (1 - s)).toFixed(1);
    direita.push(`${(50 + meia).toFixed(1)} ${y}`);
    esquerda.unshift(`${(50 - meia).toFixed(1)} ${y}`);
  }
  return `M${[...direita, ...esquerda].join('L')}Z`;
}
