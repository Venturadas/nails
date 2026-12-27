/**
 * UNHA QUE ACEITA TINTA
 * Mantém dois desenhos: a tinta aplicada e a letra da marca. A letra muda de cor
 * só onde o pincel passou, então a palavra "acende" conforme a pessoa pinta.
 */
import { CanvasTexture, MeshPhysicalMaterial, SRGBColorSpace, type Vector2 } from 'three';
import { comprimentos, type IdFormato } from '@/lib/contorno';

const L = 320;
const A = 640;
const COR_NUA = '#EDD3CA';
const LETRA_NUA = '#C99C90';

function novoCanvas(largura = L, altura = A) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  return canvas.getContext('2d')!;
}

export class UnhaPintavel {
  readonly material: MeshPhysicalMaterial;

  private final = novoCanvas();
  private tinta = novoCanvas();
  private tintaDaLetra = novoCanvas();
  private letra = novoCanvas();
  private rascunho = novoCanvas();
  private brilho = novoCanvas(L / 4, A / 4);
  private texturaCor = new CanvasTexture(this.final.canvas);
  private texturaBrilho = new CanvasTexture(this.brilho.canvas);
  private mudou = true;

  constructor(letra: string, formato: IdFormato) {
    this.desenharLetra(letra, formato);

    // O canal verde deste mapa controla o brilho: claro é fosco, escuro é molhado.
    this.brilho.fillStyle = 'rgb(0,150,0)';
    this.brilho.fillRect(0, 0, L, A);

    this.texturaCor.colorSpace = SRGBColorSpace;
    this.texturaCor.anisotropy = 4;
    this.material = new MeshPhysicalMaterial({
      map: this.texturaCor,
      roughness: 1,
      roughnessMap: this.texturaBrilho,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
    });
    this.atualizar();
  }

  private desenharLetra(letra: string, formato: IdFormato) {
    // A unha é mais comprida que larga; a escala evita que a letra estique junto.
    const proporcao = A / L / comprimentos[formato];
    this.letra.font = `${L * 0.92}px Shrikhand`;
    this.letra.textAlign = 'center';
    this.letra.translate(L / 2, A - (0.4 * A) / comprimentos[formato]);
    this.letra.scale(1, proporcao);
    this.letra.fillText(letra, 0, 0);
  }

  /** Um traço do pincel entre dois pontos da superfície (coordenadas UV). */
  pincelar(de: Vector2, ate: Vector2, cor: string, corDaLetra: string, largura = 0.4) {
    const tracar = (p: CanvasRenderingContext2D, tom: string, escala = 1) => {
      p.strokeStyle = tom;
      p.lineCap = 'round';
      p.lineWidth = largura * L * escala;
      p.beginPath();
      p.moveTo(de.x * L * escala, (1 - de.y) * A * escala);
      p.lineTo(ate.x * L * escala + 0.01, (1 - ate.y) * A * escala);
      p.stroke();
    };
    tracar(this.tinta, cor);
    tracar(this.tintaDaLetra, corDaLetra);
    tracar(this.brilho, 'rgb(0,34,0)', 1 / 4);
    this.mudou = true;
  }

  /** Cobre a unha inteira de uma vez (fim da pintura automática). */
  cobrir(cor: string, corDaLetra: string) {
    for (const [p, tom] of [[this.tinta, cor], [this.tintaDaLetra, corDaLetra], [this.brilho, 'rgb(0,34,0)']] as const) {
      p.fillStyle = tom;
      p.fillRect(0, 0, L, A);
    }
    this.mudou = true;
  }

  /** Junta as camadas. Chamado a cada quadro, mas só trabalha se houve tinta nova. */
  atualizar() {
    if (!this.mudou) return;
    this.mudou = false;

    const recortarLetra = (origem: CanvasRenderingContext2D | string) => {
      const p = this.rascunho;
      p.globalCompositeOperation = 'copy';
      p.drawImage(this.letra.canvas, 0, 0);
      p.globalCompositeOperation = 'source-in';
      if (typeof origem === 'string') {
        p.fillStyle = origem;
        p.fillRect(0, 0, L, A);
      } else {
        p.drawImage(origem.canvas, 0, 0);
      }
      this.final.drawImage(p.canvas, 0, 0);
    };

    this.final.fillStyle = COR_NUA;
    this.final.fillRect(0, 0, L, A);
    recortarLetra(LETRA_NUA);
    this.final.drawImage(this.tinta.canvas, 0, 0);
    recortarLetra(this.tintaDaLetra);

    this.texturaCor.needsUpdate = true;
    this.texturaBrilho.needsUpdate = true;
  }
}
