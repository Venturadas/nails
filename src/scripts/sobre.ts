/**
 * CAMADAS DA UNHA
 * Conforme a página rola, as quatro camadas se separam. O texto ao lado já está
 * visível o tempo todo; a animação só mostra onde cada etapa fica.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { movimentoReduzido } from '@/lib/tres-d/estudio';

export function iniciarSobre(raiz: HTMLElement) {
  if (movimentoReduzido) return; // o CSS já mostra as camadas separadas

  gsap.registerPlugin(ScrollTrigger);
  gsap.fromTo(
    raiz,
    { '--abertura': 0.08 },
    {
      '--abertura': 1,
      ease: 'none',
      scrollTrigger: { trigger: raiz, start: 'top 75%', end: 'center 50%', scrub: 0.6 },
    },
  );
}
