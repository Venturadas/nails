/**
 * ACABAMENTOS
 * Cada modelo do catálogo é desenhado por código em um canvas e vira a textura
 * da unha. Nada de foto: trocar a cor redesenha o modelo na hora.
 */
import {
  CanvasTexture, Color, InstancedMesh, Matrix4, MeshPhysicalMaterial, SphereGeometry,
  SRGBColorSpace,
} from 'three';
import type { Modelo } from '@/data/catalogo';
import type { IdFormato } from '@/lib/contorno';
import { pontoNaUnha } from './geometria';

export type IdAcabamento = Modelo['id'] | 'lisa' | 'natural';
type Pincel = CanvasRenderingContext2D;

const L = 384;
const A = 768;
const BASE_ROSADA = '#EBC4BA';
const LEITOSO = '#F6EDE8';

/** Sorteio com semente: o mármore sai sempre igual, em qualquer aparelho. */
function sorteador(semente: number) {
  let n = semente;
  return (min = 0, max = 1) => {
    n = (n * 16807) % 2147483647;
    return min + (n / 2147483647) * (max - min);
  };
}

/** Mistura duas cores; `peso` 0 devolve a primeira e 1 devolve a segunda. */
const misturar = (a: string, b: string, peso: number) =>
  `#${new Color(a).lerp(new Color(b), peso).getHexString()}`;

function criarTextura(pintar: (p: Pincel) => void, ehCor = true): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = L;
  canvas.height = A;
  pintar(canvas.getContext('2d')!);
  const textura = new CanvasTexture(canvas);
  if (ehCor) textura.colorSpace = SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

const preencher = (p: Pincel, cor: string | CanvasGradient) => {
  p.fillStyle = cor;
  p.fillRect(0, 0, L, A);
};

/** Espalha flocos; `corDoFloco` decide se é o desenho ou o mapa de relevo. */
function flocos(p: Pincel, corDoFloco: (sorteio: ReturnType<typeof sorteador>) => string) {
  const posicao = sorteador(41);
  const tom = sorteador(97);
  for (let i = 0; i < 3800; i++) {
    const raio = posicao(2, 7);
    p.fillStyle = corDoFloco(tom);
    p.beginPath();
    const x = posicao(0, L);
    const y = posicao(0, A);
    const giro = posicao(0, 6);
    for (let k = 0; k < 6; k++) {
      p.lineTo(x + raio * Math.cos(giro + k * 1.047), y + raio * Math.sin(giro + k * 1.047));
    }
    p.fill();
  }
}

/** Desenho de cada modelo. No canvas, y = 0 é a ponta e y = A é a cutícula. */
const desenhos: Partial<Record<IdAcabamento, (p: Pincel, cor: string) => void>> = {
  francesinha(p, cor) {
    preencher(p, BASE_ROSADA);
    p.fillStyle = cor;
    p.beginPath();
    p.moveTo(0, 0);
    p.lineTo(L, 0);
    p.lineTo(L, A * 0.46);
    // A linha do sorriso: sobe no meio e desce nas laterais.
    p.quadraticCurveTo(L / 2, A * 0.18, 0, A * 0.46);
    p.fill();
  },

  aura(p, cor) {
    preencher(p, misturar(cor, LEITOSO, 0.82));
    const brilho = p.createRadialGradient(L / 2, A * 0.55, 0, L / 2, A * 0.55, A * 0.36);
    brilho.addColorStop(0, cor);
    brilho.addColorStop(0.35, `${cor}E0`);
    brilho.addColorStop(1, `${cor}00`);
    preencher(p, brilho);
  },

  marmore(p, cor) {
    preencher(p, LEITOSO);
    const sorteio = sorteador(23);
    // Primeiro manchas borradas (profundidade), depois veios finos (desenho).
    for (const [quantos, espessura, borrao, opacidade] of [[5, 46, 22, 0.4], [6, 9, 3, 0.75], [9, 2.4, 0, 0.95]]) {
      p.filter = borrao ? `blur(${borrao}px)` : 'none';
      p.globalAlpha = opacidade;
      p.strokeStyle = cor;
      for (let i = 0; i < quantos; i++) {
        p.lineWidth = espessura * sorteio(0.6, 1.3);
        let x = sorteio(-80, L * 0.6);
        let y = sorteio(A * 0.1, A * 1.1);
        p.beginPath();
        p.moveTo(x, y);
        // Ligar pelos pontos médios deixa o veio contínuo, sem quinas.
        for (let k = 0; k < 9; k++) {
          const proximoX = x + sorteio(5, 95);
          const proximoY = y - sorteio(-35, 105);
          p.quadraticCurveTo(x, y, (x + proximoX) / 2, (y + proximoY) / 2);
          x = proximoX;
          y = proximoY;
        }
        p.stroke();
      }
    }
    p.filter = 'none';
    p.globalAlpha = 1;
  },

  tartaruga(p, cor) {
    preencher(p, misturar(cor, '#C97A2C', 0.62));
    const sorteio = sorteador(7);
    // Três passadas, da mais clara à mais escura, imitam camadas translúcidas.
    for (const [tom, raioMax, opacidade] of [['#8A4413', 96, 0.55], ['#4A1D0C', 78, 0.7], ['#1F0A08', 52, 0.85]] as const) {
      p.filter = 'blur(7px)';
      p.fillStyle = tom;
      p.globalAlpha = opacidade;
      for (let i = 0; i < 17; i++) {
        const x = sorteio(0, L);
        const y = sorteio(0, A);
        p.beginPath();
        p.ellipse(x, y, sorteio(18, raioMax), sorteio(14, raioMax * 0.7), sorteio(0, 3), 0, 7);
        p.fill();
      }
    }
    p.filter = 'none';
    p.globalAlpha = 1;
  },

  glitter(p, cor) {
    preencher(p, cor);
    flocos(p, (tom) => misturar(cor, tom() > 0.3 ? '#FFFFFF' : '#2E0714', tom(0, 0.6)));
  },
};

/** Faixa de luz do esmalte magnético: linha viva no centro e poeira em volta. */
function faixaMagnetica(p: Pincel) {
  preencher(p, '#000000');
  p.save();
  p.translate(L / 2, A / 2);
  p.rotate(0.32);
  const faixa = p.createLinearGradient(-L * 0.42, 0, L * 0.42, 0);
  faixa.addColorStop(0, '#000000');
  faixa.addColorStop(0.36, '#3A3A3A');
  faixa.addColorStop(0.5, '#FFFFFF');
  faixa.addColorStop(0.64, '#3A3A3A');
  faixa.addColorStop(1, '#000000');
  p.fillStyle = faixa;
  p.fillRect(-L, -A, L * 2, A * 2);
  p.restore();

  // Pontinhos escuros por cima dão o aspecto de pó de metal.
  const sorteio = sorteador(61);
  for (let i = 0; i < 9000; i++) {
    p.fillStyle = `rgba(0,0,0,${sorteio(0.1, 0.55)})`;
    p.fillRect(sorteio(0, L), sorteio(0, A), 2, 2);
  }
}

export function criarAcabamento(id: IdAcabamento, cor: string): MeshPhysicalMaterial {
  // Ponto de partida comum: cor lisa coberta por uma camada de selante brilhante.
  const material = new MeshPhysicalMaterial({
    color: cor, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.04,
  });

  const desenho = desenhos[id];
  if (desenho) {
    material.color.set('#FFFFFF');
    material.map = criarTextura((p) => desenho(p, cor));
  }

  switch (id) {
    case 'natural': // unha sem esmalte: fosca e sem selante
      material.color.set('#E3BFB1');
      material.roughness = 0.55;
      material.clearcoat = 0;
      break;
    case 'cromada':
      material.color.set(misturar(cor, '#FFFFFF', 0.28));
      material.metalness = 1;
      material.roughness = 0.07;
      material.iridescence = 0.45;
      material.iridescenceIOR = 1.6;
      break;
    case 'olho-de-gato':
      material.color.set(misturar(cor, '#12030A', 0.8));
      material.emissive.set(misturar(cor, '#FFFFFF', 0.3));
      material.emissiveMap = criarTextura(faixaMagnetica);
      break;
    case 'glitter':
      material.metalness = 0.75;
      material.roughness = 0.3;
      // Cada floco aponta para um lado; por isso eles piscam ao girar.
      material.normalMap = criarTextura((p) => {
        preencher(p, 'rgb(128,128,255)');
        flocos(p, (tom) => `rgb(${tom(40, 215)},${tom(40, 215)},225)`);
      }, false);
      break;
  }
  return material;
}

/** Libera a memória da placa de vídeo quando o acabamento sai de cena. */
export function descartarAcabamento(material: MeshPhysicalMaterial): void {
  material.map?.dispose();
  material.emissiveMap?.dispose();
  material.normalMap?.dispose();
  material.dispose();
}

const esferaPerola = new SphereGeometry(1, 20, 14);
const materialPerola = new MeshPhysicalMaterial({
  color: '#FBF3EC', roughness: 0.22, clearcoat: 1, iridescence: 0.6, sheen: 0.4,
});

/** Pérolas em relevo: um arco na cutícula e uma fileira subindo pelo centro. */
export function criarPerolas(formato: IdFormato): InstancedMesh {
  const pontos: [u: number, s: number, raio: number][] = [];
  for (let i = -4; i <= 4; i++) {
    const lado = i / 4;
    pontos.push([lado * 0.74, 0.1 + 0.15 * lado * lado, 0.042 - Math.abs(lado) * 0.012]);
  }
  for (let i = 0; i < 5; i++) pontos.push([0, 0.2 + i * 0.085, 0.036 - i * 0.005]);

  const perolas = new InstancedMesh(esferaPerola, materialPerola, pontos.length);
  pontos.forEach(([u, s, raio], i) => {
    const p = pontoNaUnha(formato, u, s);
    perolas.setMatrixAt(i, new Matrix4().makeScale(raio, raio, raio).setPosition(p.x, p.y, p.z + raio * 0.45));
  });
  return perolas;
}
