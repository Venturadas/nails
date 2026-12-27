/**
 * ESTÚDIO 3D
 * Prepara o que toda cena precisa: câmera, luz de softbox, tamanho da tela e o
 * laço de animação. As cenas só cuidam das unhas.
 */
import {
  BoxGeometry, Color, Mesh, MeshBasicMaterial, NeutralToneMapping, PerspectiveCamera,
  PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer, type Texture,
} from 'three';

export const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Estudio {
  cena: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  /** Área visível no plano z = 0, em unidades da cena. */
  area: { largura: number; altura: number };
}

interface Opcoes {
  /** Tamanho mínimo que precisa caber na tela; a câmera se afasta até caber. */
  enquadrar: { largura: number; altura: number };
  aoRedimensionar?: (estudio: Estudio) => void;
  aCadaQuadro?: (tempo: number, delta: number) => void;
  /** Substitui o desenho padrão (o antes e depois desenha duas metades). */
  desenhar?: (estudio: Estudio) => void;
}

/** Luzes em forma de faixa: viram os reflexos compridos típicos de unha em gel. */
function criarAmbiente(renderer: WebGLRenderer): Texture {
  const sala = new Scene();
  sala.background = new Color('#c6c0bd');
  const caixa = new BoxGeometry();
  const painel = (forca: number, pos: [number, number, number], tam: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color: new Color().setScalar(forca) });
    const luz = new Mesh(caixa, material);
    luz.position.set(...pos);
    luz.scale.set(...tam);
    luz.lookAt(0, 0, 0);
    sala.add(luz);
  };
  painel(9, [-5, 3, 6], [1.3, 7, 0.1]);
  painel(5, [6, 1, 4], [0.8, 8, 0.1]);
  painel(3.2, [0, 9, 2], [9, 4, 0.1]);
  // Painéis escuros: sem sombra para refletir, o metal pareceria plástico.
  painel(0.32, [1.4, -1, 8], [2.6, 5, 0.1]);
  painel(0.02, [-8, 0, 1], [3, 9, 0.1]);
  painel(0.05, [0, -8, 2], [12, 6, 0.1]);

  const gerador = new PMREMGenerator(renderer);
  const { texture } = gerador.fromScene(sala, 0.015);
  gerador.dispose();
  return texture;
}

export function criarEstudio(canvas: HTMLCanvasElement, opcoes: Opcoes): Estudio {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.outputColorSpace = SRGBColorSpace;
  // Este mapeamento preserva o tom do produto: o esmalte fica igual à amostra.
  renderer.toneMapping = NeutralToneMapping;

  const cena = new Scene();
  cena.environment = criarAmbiente(renderer);
  cena.environmentIntensity = 1.15;
  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  const estudio: Estudio = { cena, camera, renderer, area: { largura: 1, altura: 1 } };

  const ajustar = () => {
    const { clientWidth: largura, clientHeight: altura } = canvas;
    if (!largura || !altura) return;
    // Acima de 2x o olho não percebe e o celular esquenta.
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(largura, altura, false);

    camera.aspect = largura / altura;
    const alturaVisivel = Math.max(
      opcoes.enquadrar.altura,
      opcoes.enquadrar.largura / camera.aspect,
    );
    camera.position.z = alturaVisivel / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.updateProjectionMatrix();
    estudio.area = { largura: alturaVisivel * camera.aspect, altura: alturaVisivel };
    opcoes.aoRedimensionar?.(estudio);
    desenhar();
  };

  const desenhar = () =>
    opcoes.desenhar ? opcoes.desenhar(estudio) : renderer.render(cena, camera);

  // Só anima enquanto a cena está na tela, para poupar bateria.
  let anterior = 0;
  const quadro = (agora: number) => {
    const delta = Math.min((agora - anterior) / 1000, 0.05);
    anterior = agora;
    opcoes.aCadaQuadro?.(agora / 1000, delta);
    desenhar();
  };
  new IntersectionObserver(([entrada]) => {
    renderer.setAnimationLoop(entrada.isIntersecting ? quadro : null);
  }).observe(canvas);

  new ResizeObserver(ajustar).observe(canvas);
  // Espera a cena terminar de ser montada antes do primeiro ajuste.
  queueMicrotask(ajustar);
  return estudio;
}
