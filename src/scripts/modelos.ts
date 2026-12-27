/**
 * CENA DOS MODELOS
 * Cinco unhas em leque com o modelo, o formato e a cor escolhidos. Arrastar gira
 * a mão; trocar uma opção vira as unhas uma a uma, como quem troca a amostra.
 */
import gsap from 'gsap';
import { Group, Mesh, type InstancedMesh, type MeshPhysicalMaterial } from 'three';
import { buscar, esmaltes } from '@/data/catalogo';
import { aoMudarEscolha, lerEscolha } from '@/lib/estado';
import { criarAcabamento, criarPerolas, descartarAcabamento } from '@/lib/tres-d/acabamentos';
import { criarEstudio, movimentoReduzido } from '@/lib/tres-d/estudio';
import { geometriaDaUnha } from '@/lib/tres-d/geometria';

const TAMANHOS = [0.8, 0.94, 1, 0.94, 0.8];
const GIRO_MAXIMO = 1.15;

export function iniciarModelos(canvas: HTMLCanvasElement) {
  const leque = new Group();
  leque.position.x = -0.12; // compensa a perspectiva do giro inicial
  let giroAlvo = -0.22;
  let inclinacaoAlvo = 0;
  let arrastando = false;

  const estudio = criarEstudio(canvas, {
    enquadrar: { largura: 4.95, altura: 3 },
    aCadaQuadro: (tempo, delta) => {
      // Parado, o leque balança devagar para a luz passear pelo acabamento.
      const balanco = arrastando || movimentoReduzido ? 0 : Math.sin(tempo * 0.6) * 0.16;
      const suavidade = 1 - Math.exp(-7 * delta);
      leque.rotation.y += (giroAlvo + balanco - leque.rotation.y) * suavidade;
      leque.rotation.x += (inclinacaoAlvo - leque.rotation.x) * suavidade;
      // Olho de gato: a faixa de luz corre para o lado oposto ao do giro.
      if (material.emissiveMap) material.emissiveMap.offset.x = leque.rotation.y * 0.42;
    },
  });

  let material: MeshPhysicalMaterial = criarAcabamento(lerEscolha().modelo, buscar(esmaltes, lerEscolha().cor).cor);

  const unhas = TAMANHOS.map((tamanho, i) => {
    const lado = i - 2;
    const suporte = new Group();
    suporte.position.set(lado * 1.0, -0.13 * lado * lado + 0.12, -0.1 * lado * lado);
    suporte.rotation.z = -lado * 0.1;
    suporte.scale.setScalar(tamanho);
    const malha = new Mesh(geometriaDaUnha(lerEscolha().formato), material);
    suporte.add(malha);
    leque.add(suporte);
    return { malha, perolas: undefined as InstancedMesh | undefined };
  });
  estudio.cena.add(leque);

  /** Veste uma unha com a escolha atual. */
  function vestir(unha: (typeof unhas)[number], indice: number) {
    const { formato, modelo } = lerEscolha();
    unha.malha.geometry = geometriaDaUnha(formato);
    unha.malha.material = material;
    // Espelhar uma sim, outra não evita que manchas e veios pareçam carimbo.
    const feitoAMao = modelo === 'marmore' || modelo === 'tartaruga';
    unha.malha.scale.x = feitoAMao && indice % 2 ? -1 : 1;
    if (unha.perolas) {
      unha.malha.remove(unha.perolas);
      unha.perolas.dispose();
      unha.perolas = undefined;
    }
    if (modelo === 'perolas') {
      unha.perolas = criarPerolas(formato);
      unha.malha.add(unha.perolas);
    }
  }

  aoMudarEscolha((atual) => {
    const antigo = material;
    material = criarAcabamento(atual.modelo, buscar(esmaltes, atual.cor).cor);

    if (movimentoReduzido) {
      unhas.forEach(vestir);
      descartarAcabamento(antigo);
      return;
    }
    // A troca acontece quando a unha está de perfil: o olho não vê o corte.
    const linha = gsap.timeline({ onComplete: () => descartarAcabamento(antigo) });
    unhas.forEach((unha, i) => {
      gsap.killTweensOf(unha.malha.rotation);
      linha
        .to(unha.malha.rotation, { y: Math.PI / 2, duration: 0.18, ease: 'power2.in' }, i * 0.05)
        // '>' cola no passo anterior desta unha; sem ele, uma esperaria a outra.
        .call(() => { vestir(unha, i); unha.malha.rotation.y = -Math.PI / 2; }, undefined, '>')
        .to(unha.malha.rotation, { y: 0, duration: 0.55, ease: 'back.out(1.6)' }, '>');
    });
  });

  // --- Girar com o dedo, o mouse ou as setas do teclado ----------------------
  const limitar = (valor: number, maximo: number) => Math.max(-maximo, Math.min(maximo, valor));
  const girar = (x: number, y = 0) => {
    giroAlvo = limitar(giroAlvo + x, GIRO_MAXIMO);
    inclinacaoAlvo = limitar(inclinacaoAlvo + y, 0.6);
  };

  // Guardamos a última posição porque o Safari do iPhone não informa movementX no toque.
  let ultimo = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (evento) => {
    arrastando = true;
    ultimo = { x: evento.clientX, y: evento.clientY };
    canvas.setPointerCapture(evento.pointerId);
  });
  canvas.addEventListener('pointermove', (evento) => {
    if (!arrastando) return;
    girar((evento.clientX - ultimo.x) * 0.009, (evento.clientY - ultimo.y) * 0.005);
    ultimo = { x: evento.clientX, y: evento.clientY };
  });
  const soltar = () => { arrastando = false; };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);

  canvas.addEventListener('keydown', (evento) => {
    const passos: Record<string, [number, number]> = {
      ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12],
    };
    const passo = passos[evento.key];
    if (!passo) return;
    evento.preventDefault();
    girar(...passo);
  });
}
