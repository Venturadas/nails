/**
 * VÍDEO DA ABERTURA
 * Botão de pausar e respeito a quem prefere menos movimento na tela.
 */
const PAUSAR = 'M7 5h3v14H7zM14 5h3v14h-3z';
const TOCAR = 'M8 5v14l11-7z';

export function iniciarVideo() {
  const video = document.querySelector<HTMLVideoElement>('[data-video]');
  const botao = document.querySelector<HTMLButtonElement>('[data-pausar]');
  if (!video || !botao) return;

  // O botão acompanha o estado real, inclusive se o celular bloquear o vídeo.
  const atualizar = () => {
    botao.setAttribute('aria-label', video.paused ? 'Tocar vídeo' : 'Pausar vídeo');
    botao.querySelector('[data-icone]')!.setAttribute('d', video.paused ? TOCAR : PAUSAR);
  };
  video.addEventListener('play', atualizar);
  video.addEventListener('pause', atualizar);
  botao.addEventListener('click', () => {
    if (video.paused) video.play().catch(atualizar);
    else video.pause();
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.autoplay = false;
    video.pause();
  }
  atualizar();
}
