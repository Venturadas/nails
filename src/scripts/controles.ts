/**
 * CONTROLES E AGENDAMENTO
 * Liga os botões de opção da página ao estado e atualiza tudo que depende da
 * escolha: a cor do site, os textos e a mensagem do WhatsApp.
 */
import { buscar, esmaltes, formatos, modelos } from '@/data/catalogo';
import { linkWhatsApp } from '@/config/site';
import { aoMudarEscolha, definirEscolha, lerEscolha, type Escolha } from '@/lib/estado';

const todos = <T extends Element>(seletor: string) => [...document.querySelectorAll<T>(seletor)];

/** Decide entre texto escuro e claro para a cor escolhida continuar legível. */
function textoSobre(cor: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(cor.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 0.22 ? 'var(--color-vinho)' : '#FFFFFF';
}

function atualizarTela(escolha: Escolha) {
  const esmalte = buscar(esmaltes, escolha.cor);
  const formato = buscar(formatos, escolha.formato);
  const modelo = buscar(modelos, escolha.modelo);

  const raiz = document.documentElement.style;
  raiz.setProperty('--esmalte', esmalte.cor);
  raiz.setProperty('--sobre-esmalte', textoSobre(esmalte.cor));

  // O mesmo campo aparece em mais de um lugar; todos precisam concordar.
  todos<HTMLInputElement>('input[data-campo]').forEach((opcao) => {
    opcao.checked = escolha[opcao.dataset.campo as keyof Escolha] === opcao.value;
  });

  const textos: Record<string, string> = {
    cor: esmalte.nome,
    formato: formato.nome.toLowerCase(),
    modelo: modelo.nome,
  };
  todos<HTMLElement>('[data-mostra]').forEach((alvo) => {
    // Só escreve se mudou, para o leitor de tela não repetir a mesma frase.
    const texto = textos[alvo.dataset.mostra!];
    if (alvo.textContent !== texto) alvo.textContent = texto;
  });
}

export function iniciarControles() {
  // Só falamos da unha no pedido se a pessoa mexeu nas opções.
  let montouUnha = false;
  todos<HTMLInputElement>('input[data-campo]').forEach((opcao) => {
    opcao.addEventListener('change', () => {
      montouUnha = true;
      document.querySelector<HTMLElement>('[data-escolha]')!.hidden = false;
      definirEscolha({ [opcao.dataset.campo!]: opcao.value });
    });
  });
  aoMudarEscolha(atualizarTela);
  atualizarTela(lerEscolha());

  // O pedido não passa por servidor: vira uma mensagem pronta no WhatsApp.
  const pedido = document.querySelector<HTMLFormElement>('[data-pedido]');
  pedido?.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = new FormData(pedido);
    const { cor, formato, modelo } = lerEscolha();
    const nome = String(dados.get('nome') ?? '').trim();
    const mensagem = [
      nome ? `Oi! Aqui é ${nome}.` : 'Oi!',
      `Quero agendar um horário ${dados.get('periodo')}.`,
      montouUnha &&
        `Escolhi no site: ${buscar(modelos, modelo).nome}, formato ${buscar(formatos, formato).nome.toLowerCase()}, cor ${buscar(esmaltes, cor).nome}.`,
    ].filter(Boolean).join(' ');
    window.open(linkWhatsApp(mensagem), '_blank', 'noopener');
  });

  // Menu do celular: fecha sozinho ao escolher um destino.
  const menu = document.querySelector<HTMLDetailsElement>('[data-menu]');
  menu?.addEventListener('click', (evento) => {
    if ((evento.target as Element).closest('a')) menu.open = false;
  });
}
