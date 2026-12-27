/**
 * CONTROLES E AGENDAMENTO
 * Liga as opções da página ao estado e monta a mensagem do WhatsApp.
 */
import { buscar, esmaltes, modelos, type Esmalte, type Modelo } from '@/data/catalogo';
import { linkWhatsApp } from '@/config/site';
import { aoMudarEscolha, definirEscolha, lerEscolha } from '@/lib/estado';

const todos = <T extends Element>(seletor: string) => [...document.querySelectorAll<T>(seletor)];

/** Marca um input de opção sem disparar o evento de troca. */
function marcar(nome: string, valor: string) {
  todos<HTMLInputElement>(`input[name="${nome}"]`).forEach((opcao) => {
    opcao.checked = opcao.value === valor;
  });
}

function iniciarModelo() {
  const resumo = document.querySelector<HTMLElement>('[data-resumo]')!;

  todos<HTMLInputElement>('input[name="modelo"]').forEach((opcao) => {
    opcao.addEventListener('change', () => {
      // Cada modelo entra já na cor sugerida para ele.
      const { id, cor } = buscar(modelos, opcao.value);
      definirEscolha({ modelo: id as Modelo['id'], cor });
    });
  });
  todos<HTMLInputElement>('input[name="cor"]').forEach((opcao) => {
    opcao.addEventListener('change', () => definirEscolha({ cor: opcao.value as Esmalte['id'] }));
  });

  aoMudarEscolha(({ cor }) => marcar('cor', cor));

  // O modelo só entra no pedido quando a cliente diz que quer.
  document.querySelector('[data-quero]')?.addEventListener('click', () => {
    resumo.hidden = false;
    escrever();
    aoMudarEscolha(escrever);
  });
  const escrever = () => {
    const { modelo, cor } = lerEscolha();
    resumo.querySelector('strong')!.textContent =
      `${buscar(modelos, modelo).nome}, ${buscar(esmaltes, cor).nome.toLowerCase()}`;
  };
  resumo.querySelector('button')?.addEventListener('click', () => { resumo.hidden = true; });
}

function iniciarPedido() {
  const pedido = document.querySelector<HTMLFormElement>('[data-pedido]')!;
  const resumo = document.querySelector<HTMLElement>('[data-resumo]')!;

  // Tocar em um serviço na lista de valores já o deixa marcado no pedido.
  todos<HTMLAnchorElement>('[data-servico]').forEach((link) => {
    link.addEventListener('click', () => marcar('servico', link.dataset.servico!));
  });

  // Não passa por servidor: o pedido vira uma mensagem pronta no WhatsApp.
  pedido.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = new FormData(pedido);
    const nome = String(dados.get('nome') ?? '').trim();
    const mensagem = [
      nome ? `Oi! Aqui é ${nome}.` : 'Oi!',
      `Quero agendar: ${dados.get('servico')}, ${dados.get('periodo')}.`,
      !resumo.hidden && `Gostei deste modelo: ${resumo.querySelector('strong')!.textContent}.`,
    ].filter(Boolean).join(' ');
    window.open(linkWhatsApp(mensagem), '_blank', 'noopener');
  });
}

/** Barra de agendar do celular: some onde já existe outro botão principal na tela. */
function iniciarBarra() {
  const barra = document.querySelector<HTMLElement>('[data-barra]')!;
  const visiveis = new Set<Element>();
  const vigia = new IntersectionObserver((entradas) => {
    entradas.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visiveis.add(target);
      else visiveis.delete(target);
    });
    barra.toggleAttribute('data-visivel', visiveis.size === 0);
    barra.inert = visiveis.size > 0;
  });
  todos('#inicio, [data-quero], #agendar').forEach((secao) => vigia.observe(secao));
}

export function iniciarControles() {
  iniciarModelo();
  iniciarPedido();
  iniciarBarra();

  // Menu do celular: fecha sozinho ao escolher um destino.
  const menu = document.querySelector<HTMLDetailsElement>('[data-menu]');
  menu?.addEventListener('click', (evento) => {
    if ((evento.target as Element).closest('a')) menu.open = false;
  });
}
