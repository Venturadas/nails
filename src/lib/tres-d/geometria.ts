/**
 * MALHA DA UNHA
 * Descreve a silhueta de cada formato e a transforma em uma "casquinha" 3D: curva de um lado ao outro,
 * arqueada no comprimento e levemente gordinha, como esmalte em gel.
 */
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

export type IdFormato = 'quadrada' | 'oval' | 'amendoada' | 'bailarina' | 'stiletto';

const comprimentos: Record<IdFormato, number> = {
  quadrada: 1.7,
  oval: 1.75,
  amendoada: 1.95,
  bailarina: 2.1,
  stiletto: 2.3,
};

/** Como a ponta afina. `t` vai de 0 (início da ponta) a 1 (extremidade). */
const pontas: Record<IdFormato, { inicio: number; largura: (t: number) => number }> = {
  quadrada: { inicio: 0.4, largura: (t) => (1 - 0.06 * t) * (1 - t ** 22) ** 0.5 },
  oval: { inicio: 0.48, largura: (t) => (1 - t ** 2.2) ** 0.5 },
  amendoada: { inicio: 0.3, largura: (t) => (1 - t ** 1.9) ** 0.72 },
  bailarina: { inicio: 0.32, largura: (t) => (1 - 0.46 * t ** 1.2) * (1 - t ** 24) ** 0.5 },
  stiletto: { inicio: 0.24, largura: (t) => (1 - t ** 1.45) ** 0.95 },
};

/** Largura relativa (0 a 1) na altura `s`, de 0 (cutícula) a 1 (ponta). */
function larguraEm(formato: IdFormato, s: number): number {
  const cuticula = 0.44 / comprimentos[formato];
  if (s < cuticula) return Math.sqrt(Math.max(0, 1 - (1 - s / cuticula) ** 2));

  const { inicio, largura } = pontas[formato];
  if (s <= inicio) return 1;
  return largura(Math.min(1, (s - inicio) / (1 - inicio)));
}

const RAIO_CURVA = 0.62; // quanto menor, mais a unha abraça o dedo
const ESPESSURA = 0.075;
const COLUNAS = 36;
const LINHAS = 72;

/**
 * Ponto da superfície. `u` vai de -1 a 1 (lados) e `s` de 0 a 1 (cutícula à ponta).
 * É exportada porque as pérolas precisam saber onde encostar.
 */
export function pontoNaUnha(formato: IdFormato, u: number, s: number, frente = true): Vector3 {
  const comprimento = comprimentos[formato];
  const x = u * 0.5 * larguraEm(formato, s);
  const angulo = x / RAIO_CURVA;

  // Curva lateral + arco no comprimento.
  let z = RAIO_CURVA * (Math.cos(angulo) - 1) - 0.09 * ((s - 0.35) * comprimento) ** 2;

  // A frente é inflada e morre nas bordas; é isso que cria o brilho arredondado.
  if (frente) {
    const lateral = Math.sqrt(1 - Math.abs(u) ** 6);
    const pontas = Math.sqrt(1 - Math.abs(2 * s - 1) ** 16);
    z += ESPESSURA * lateral * pontas;
  }
  return new Vector3(RAIO_CURVA * Math.sin(angulo), (s - 0.5) * comprimento, z);
}

const cache = new Map<IdFormato, BufferGeometry>();

export function geometriaDaUnha(formato: IdFormato): BufferGeometry {
  const pronta = cache.get(formato);
  if (pronta) return pronta;

  const posicoes: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Duas faces: a da frente (inflada) e a de trás (rente ao dedo).
  for (const frente of [true, false]) {
    const inicio = posicoes.length / 3;
    for (let l = 0; l <= LINHAS; l++) {
      // Evita largura zero nas extremidades, que deixaria os reflexos quebrados.
      const s = 0.0006 + 0.9988 * ((1 - Math.cos((Math.PI * l) / LINHAS)) / 2);
      for (let c = 0; c <= COLUNAS; c++) {
        const u = Math.sin(Math.PI * (c / COLUNAS - 0.5));
        const p = pontoNaUnha(formato, u, s, frente);
        posicoes.push(p.x, p.y, p.z);
        // UV plano: o desenho não encolhe junto com a ponta.
        uvs.push(0.5 + u * 0.5 * larguraEm(formato, s), s);
      }
    }
    for (let l = 0; l < LINHAS; l++) {
      for (let c = 0; c < COLUNAS; c++) {
        const a = inicio + l * (COLUNAS + 1) + c;
        const b = a + COLUNAS + 1;
        if (frente) indices.push(a, a + 1, b, b, a + 1, b + 1);
        else indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }

  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new Float32BufferAttribute(posicoes, 3));
  geometria.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  cache.set(formato, geometria);
  return geometria;
}
