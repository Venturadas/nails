/**
 * CENA DO ANTES E DEPOIS
 * A mesma mão é desenhada duas vezes no mesmo canvas: à esquerda do divisor sem
 * esmalte, à direita pronta. O recorte (scissor) faz as metades se encaixarem.
 */
import { CapsuleGeometry, Group, Mesh, MeshPhysicalMaterial } from 'three';
import { buscar, esmaltes } from '@/data/catalogo';
import { resultados } from '@/data/resultados';
import { criarAcabamento, descartarAcabamento } from '@/lib/tres-d/acabamentos';
import { criarEstudio } from '@/lib/tres-d/estudio';
import { geometriaDaUnha } from '@/lib/tres-d/geometria';

// Do mindinho ao indicador, com o polegar mais baixo no canto.
const DEDOS = [
  { x: -1.75, y: -0.52, tamanho: 0.8, giro: 0.1 },
  { x: -0.62, y: 0, tamanho: 0.94, giro: 0.03 },
  { x: 0.58, y: 0.14, tamanho: 1, giro: -0.02 },
  { x: 1.78, y: -0.1, tamanho: 0.94, giro: -0.09 },
];
// Unhas naturais nunca têm todas o mesmo comprimento.
const DESGASTE = [0.94, 1.03, 0.9, 1];

export function iniciarResultados(raiz: HTMLElement) {
  // Os textos trocam mesmo sem 3D, por isso ficam antes da criação da cena.
  const opcoes = [...raiz.querySelectorAll<HTMLInputElement>('input[name="resultado"]')];
  const mostrarTexto = (id: string) => {
    raiz.querySelectorAll<HTMLElement>('[data-resultado-texto]').forEach((texto) => {
      texto.hidden = texto.dataset.resultadoTexto !== id;
    });
  };
  opcoes.forEach((opcao) => opcao.addEventListener('change', () => mostrarTexto(opcao.value)));

  const canvas = raiz.querySelector('canvas')!;
  const divisor = raiz.querySelector<HTMLInputElement>('[data-divisor]')!;
  const antes = new Group();
  const depois = new Group();

  const estudio = criarEstudio(canvas, {
    enquadrar: { largura: 4.9, altura: 3.9 },
    desenhar: ({ renderer, cena, camera }) => {
      const { clientWidth: largura, clientHeight: altura } = canvas;
      const corte = (Number(divisor.value) / 100) * largura;
      renderer.setScissorTest(true);
      for (const [grupo, x, tamanho] of [[antes, 0, corte], [depois, corte, largura - corte]] as const) {
        antes.visible = grupo === antes;
        depois.visible = grupo === depois;
        renderer.setScissor(x, 0, tamanho, altura);
        renderer.render(cena, camera);
      }
    },
  });

  // Mão de manequim azulada: mostra o encaixe sem imitar a pele de ninguém.
  const porcelana = new MeshPhysicalMaterial({ color: '#A9C2CF', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const formaDoDedo = new CapsuleGeometry(0.62, 6, 24, 48);
  const natural = criarAcabamento('natural', '');
  let pronto = criarAcabamento('lisa', '#FFFFFF');

  const unhasProntas = DEDOS.map(({ x, y, tamanho, giro }, i) => {
    const dedo = new Group();
    dedo.position.set(x, y, 0);
    dedo.rotation.z = giro;
    dedo.scale.setScalar(tamanho);

    const corpo = new Mesh(formaDoDedo, porcelana);
    corpo.scale.z = 0.86; // dedos são levemente achatados
    corpo.position.y = -3.55;
    dedo.add(corpo);
    estudio.cena.add(dedo);

    // As duas unhas nascem no mesmo ponto: só o comprimento muda.
    const criarUnha = (grupo: Group, material: MeshPhysicalMaterial) => {
      const suporte = new Group();
      suporte.position.copy(dedo.position);
      suporte.rotation.copy(dedo.rotation);
      suporte.scale.copy(dedo.scale);
      const malha = new Mesh(geometriaDaUnha('natural'), material);
      malha.position.z = 0.56;
      suporte.add(malha);
      grupo.add(suporte);
      return malha;
    };
    const crua = criarUnha(antes, natural);
    crua.scale.y = DESGASTE[i];
    apoiar(crua, 1.12 * DESGASTE[i]);
    return criarUnha(depois, pronto);
  });
  estudio.cena.add(antes, depois);
  estudio.cena.position.y = -0.15;

  /** Encosta a cutícula sempre na mesma altura do dedo. */
  function apoiar(malha: Mesh, comprimento: number) {
    malha.position.y = -1.0 + comprimento / 2;
  }

  function mostrar(id: string) {
    const resultado = buscar(resultados, id);
    descartarAcabamento(pronto);
    pronto = criarAcabamento(resultado.acabamento, buscar(esmaltes, resultado.cor).cor);
    unhasProntas.forEach((malha) => {
      malha.geometry = geometriaDaUnha(resultado.formato);
      malha.material = pronto;
      malha.geometry.computeBoundingBox();
      apoiar(malha, malha.geometry.boundingBox!.max.y * 2);
    });
  }

  divisor.addEventListener('input', () => raiz.style.setProperty('--corte', `${divisor.value}%`));
  opcoes.forEach((opcao) => opcao.addEventListener('change', () => mostrar(opcao.value)));
  mostrar(opcoes.find((opcao) => opcao.checked)?.value ?? resultados[0].id);
}
