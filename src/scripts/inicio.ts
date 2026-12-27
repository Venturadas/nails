/**
 * CENA DO INÍCIO
 * Cinco unhas soletram "nails". O pincel pinta as três primeiras sozinho e deixa
 * as duas últimas para a visitante: passar o pincel (ou tocar) continua a palavra.
 */
import gsap from 'gsap';
import { Group, Mesh, Raycaster, Vector2, Vector3 } from 'three';
import { buscar, esmaltes, formatos } from '@/data/catalogo';
import { aoMudarEscolha, lerEscolha } from '@/lib/estado';
import { criarEstudio, movimentoReduzido } from '@/lib/tres-d/estudio';
import { geometriaDaUnha } from '@/lib/tres-d/geometria';
import { criarPincel } from '@/lib/tres-d/pincel';
import { UnhaPintavel } from '@/lib/tres-d/pintura';

const ESPACO = 1.1; // distância entre o centro de uma unha e o da próxima
const LARGURA = ESPACO * 4 + 0.9;
const BASE = -1.12; // linha em que todas as cutículas se apoiam

export async function iniciarInicio(canvas: HTMLCanvasElement) {
  // A letra é desenhada em canvas, então a fonte precisa ter chegado antes.
  await document.fonts.load('100px Shrikhand', 'nails');

  const fileira = new Group();
  // Mesma margem lateral que o CSS dá ao texto, em pixels.
  const recuo = () => parseFloat(getComputedStyle(canvas.previousElementSibling!).paddingLeft);
  const estudio = criarEstudio(canvas, {
    enquadrar: { largura: LARGURA + 0.62, altura: 2.62 },
    // Alinha a primeira unha à margem esquerda, na mesma linha do texto abaixo.
    aoRedimensionar: ({ area }) => {
      const margem = (area.largura * recuo()) / canvas.clientWidth;
      fileira.position.x = -area.largura / 2 + LARGURA / 2 + margem;
      fileira.position.y = -area.altura / 2 - BASE + 0.14;
      descanso.set(Math.min(fileira.position.x + LARGURA / 2 + 0.75, area.largura / 2 - 0.5), -0.6, 0.3);
      if (!ocupado && !mouseNaCena) pincel.grupo.position.copy(repouso());
    },
    aCadaQuadro: (tempo, delta) => {
      unhas.forEach(({ malha, pintura }, i) => {
        pintura.atualizar();
        if (movimentoReduzido) return;
        // As unhas se inclinam de leve na direção do ponteiro: o reflexo acompanha.
        const suavidade = 1 - Math.exp(-5 * delta);
        malha.rotation.y += (ponteiro.x * 0.3 + Math.sin(tempo * 0.7 + i) * 0.05 - malha.rotation.y) * suavidade;
        malha.rotation.x += (-0.1 - ponteiro.y * 0.12 - malha.rotation.x) * suavidade;
      });
      if (mouseNaCena && !ocupado) {
        pincel.grupo.position.lerp(alvo, 1 - Math.exp(-22 * delta));
      }
    },
  });

  const unhas = [...'nails'].map((letra, i) => {
    const formato = formatos[i];
    const pintura = new UnhaPintavel(letra, formato.id);
    const malha = new Mesh(geometriaDaUnha(formato.id), pintura.material);
    malha.position.set((i - 2) * ESPACO, BASE + formato.comprimento / 2, 0);
    malha.rotation.x = -0.1;
    fileira.add(malha);
    return { malha, pintura, pintada: false };
  });
  estudio.cena.add(fileira);

  const pincel = criarPincel();
  estudio.cena.add(pincel.grupo);

  const ponteiro = new Vector2();
  const alvo = new Vector3();
  const descanso = new Vector3();
  let mouseNaCena = false;
  let ocupado = false; // verdadeiro enquanto a pintura automática usa o pincel

  /** Pincel parado: sobre a próxima unha sem cor ou, se acabaram, ao lado. */
  const repouso = () => {
    const proxima = unhas.find((u) => !u.pintada);
    if (!proxima) return descanso;
    return proxima.malha.getWorldPosition(new Vector3()).add(new Vector3(0.22, -0.12, 0.35));
  };

  const esmalteAtual = () => buscar(esmaltes, lerEscolha().cor);
  pincel.trocarCor(esmalteAtual().cor);

  /** Pinta uma unha como na vida real: um traço no meio e um em cada lado. */
  function pintarSozinho(indice: number, duracao = 0.95) {
    const { malha, pintura } = unhas[indice];
    const { comprimento } = formatos[indice];
    const linha = gsap.timeline();
    unhas[indice].pintada = true;

    for (const x of [0.5, 0.2, 0.8]) {
      const passo = { s: 0.06 };
      const anterior = new Vector2(x, 0.06);
      const atual = new Vector2();
      const noMundo = () =>
        malha.localToWorld(new Vector3(x - 0.5, (passo.s - 0.5) * comprimento, 0.08));

      linha
        .to(pincel.grupo.position, {
          duration: duracao * 0.13,
          ease: 'power2.out',
          x: () => noMundo().x, y: () => noMundo().y, z: () => noMundo().z,
        })
        .to(passo, {
          s: 0.97,
          duration: duracao * 0.2,
          ease: 'power1.inOut',
          onUpdate: () => {
            // Lido a cada traço: se ela trocar o esmalte no meio, a cor nova já vale.
            const { cor, letra } = esmalteAtual();
            atual.set(x, passo.s);
            pintura.pincelar(anterior, atual, cor, letra, 0.46);
            anterior.copy(atual);
            pincel.grupo.position.copy(noMundo());
          },
        });
    }
    // Garante que nenhum canto ficou sem cor.
    return linha.call(() => {
      const { cor, letra } = esmalteAtual();
      pintura.cobrir(cor, letra);
    });
  }

  // O convite muda junto com a cena: diz quantas unhas ainda estão sem cor.
  const numeros = ['', 'uma', 'duas', 'três', 'quatro', 'cinco'];
  const convite = document.querySelector('[data-convite]')!;
  function atualizarConvite() {
    const faltam = unhas.filter((u) => !u.pintada).length;
    const texto = faltam
      ? `${faltam === 1 ? 'Falta uma unha' : `Faltam ${numeros[faltam]} unhas`}. Escolha um esmalte e passe o pincel, ou toque na unha para pintar.`
      : 'Todas pintadas. Troque o esmalte e misture as cores, ou monte a sua no catálogo.';
    if (convite.textContent !== texto) convite.textContent = texto;
  }

  let sequencia: gsap.core.Timeline | undefined;

  /** Pinta uma lista de unhas em ordem e devolve o pincel ao repouso. */
  function pintarEmOrdem(indices: number[], duracao?: number, espera = 0) {
    sequencia?.progress(1);
    if (movimentoReduzido) {
      const { cor, letra } = esmalteAtual();
      indices.forEach((i) => {
        unhas[i].pintada = true;
        unhas[i].pintura.cobrir(cor, letra);
      });
      pincel.grupo.position.copy(repouso());
      atualizarConvite();
      return;
    }
    ocupado = true;
    sequencia = gsap.timeline({ delay: espera });
    indices.forEach((i) => sequencia!.add(pintarSozinho(i, duracao)));
    sequencia.call(() => {
      ocupado = false;
      atualizarConvite();
      if (mouseNaCena) return; // o pincel já volta a seguir o mouse
      const destino = repouso();
      gsap.to(pincel.grupo.position, { x: destino.x, y: destino.y, z: destino.z, duration: 0.7, ease: 'power3.out' });
    });
  }

  // --- Interação -----------------------------------------------------------
  const raio = new Raycaster();
  const malhas = unhas.map((u) => u.malha);
  let ultimoToque: { indice: number; uv: Vector2 } | null = null;
  let inicioDoToque = { x: 0, y: 0, tempo: 0 };

  function acertar(evento: PointerEvent) {
    const caixa = canvas.getBoundingClientRect();
    ponteiro.set(
      ((evento.clientX - caixa.left) / caixa.width) * 2 - 1,
      -((evento.clientY - caixa.top) / caixa.height) * 2 + 1,
    );
    raio.setFromCamera(ponteiro, estudio.camera);
    return raio.intersectObjects(malhas)[0];
  }

  canvas.addEventListener('pointermove', (evento) => {
    const acerto = acertar(evento);
    mouseNaCena = true;
    // Cancela a volta ao repouso, que disputaria o pincel com o mouse.
    if (!ocupado) gsap.killTweensOf(pincel.grupo.position);
    if (!acerto?.uv) {
      // Fora das unhas o pincel flutua um pouco à frente, sem pintar.
      raio.ray.at((estudio.camera.position.z - 0.5) / -raio.ray.direction.z, alvo);
      ultimoToque = null;
      return;
    }
    alvo.copy(acerto.point);
    if (ocupado) return;

    const indice = malhas.indexOf(acerto.object as (typeof malhas)[number]);
    const de = ultimoToque?.indice === indice ? ultimoToque.uv : acerto.uv;
    const { cor, letra } = esmalteAtual();
    unhas[indice].pintura.pincelar(de, acerto.uv, cor, letra);
    unhas[indice].pintada = true;
    atualizarConvite();
    ultimoToque = { indice, uv: acerto.uv.clone() };
  });

  canvas.addEventListener('pointerdown', (evento) => {
    inicioDoToque = { x: evento.clientX, y: evento.clientY, tempo: evento.timeStamp };
  });

  // Toque curto e parado pinta a unha inteira; é o caminho mais fácil no celular.
  canvas.addEventListener('pointerup', (evento) => {
    const distancia = Math.hypot(evento.clientX - inicioDoToque.x, evento.clientY - inicioDoToque.y);
    if (distancia > 10 || evento.timeStamp - inicioDoToque.tempo > 400) return;
    const acerto = acertar(evento);
    if (acerto) pintarEmOrdem([malhas.indexOf(acerto.object as (typeof malhas)[number])]);
  });

  const sair = () => {
    mouseNaCena = false;
    ultimoToque = null;
    ponteiro.set(0, 0);
    if (ocupado) return;
    const destino = repouso();
    gsap.to(pincel.grupo.position, { x: destino.x, y: destino.y, z: destino.z, duration: 0.6, ease: 'power3.out' });
  };
  canvas.addEventListener('pointerleave', sair);
  canvas.addEventListener('pointercancel', sair);

  document.querySelector('[data-pintar-todas]')?.addEventListener('click', () => {
    pintarEmOrdem([0, 1, 2, 3, 4], 0.6);
  });

  aoMudarEscolha((atual, anterior) => {
    if (atual.cor !== anterior.cor) pincel.trocarCor(esmalteAtual().cor);
  });

  pintarEmOrdem([0, 1, 2], 1, 0.5);
}
