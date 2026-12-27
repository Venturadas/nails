/**
 * PONTO DE ENTRADA
 * Os controles ligam na hora. As cenas 3D são baixadas só quando chegam perto da
 * tela, para a página abrir rápido no celular.
 */
import { iniciarControles } from './controles';

/** Executa `iniciar` uma única vez, um pouco antes de o elemento aparecer. */
function aoAproximar(seletor: string, iniciar: (elemento: HTMLElement) => Promise<void>) {
  const elemento = document.querySelector<HTMLElement>(seletor);
  if (!elemento) return;

  const vigia = new IntersectionObserver(async ([entrada]) => {
    if (!entrada.isIntersecting) return;
    vigia.disconnect();
    try {
      await iniciar(elemento);
      elemento.dataset.cena = 'pronta';
    } catch (erro) {
      // Sem WebGL a página continua útil: o CSS mostra a alternativa.
      elemento.dataset.cena = 'indisponivel';
      console.warn('Cena 3D indisponível:', erro);
    }
  }, { rootMargin: '500px' });
  vigia.observe(elemento);
}

iniciarControles();

aoAproximar('[data-inicio]', async (raiz) => {
  const { iniciarInicio } = await import('./inicio');
  await iniciarInicio(raiz.querySelector('canvas')!);
});
aoAproximar('[data-camadas]', async (raiz) => {
  (await import('./sobre')).iniciarSobre(raiz);
});
aoAproximar('[data-palco]', async (raiz) => {
  (await import('./catalogo')).iniciarCatalogo(raiz.querySelector('canvas')!);
});
aoAproximar('[data-resultados]', async (raiz) => {
  (await import('./resultados')).iniciarResultados(raiz);
});
