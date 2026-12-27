/**
 * CONFIGURAÇÃO DO NEGÓCIO
 * Tudo que muda de uma empreendedora para outra fica aqui, para ninguém
 * precisar procurar telefone, horário ou preço no meio do código.
 */
export const site = {
  nome: 'nailsDesign',
  descricao: 'Unhas com hora marcada. Veja os valores, escolha um modelo e agende pelo WhatsApp.',

  // Só números, com código do país e DDD. Exemplo: '5511999999999'.
  // Vazio: o WhatsApp abre com a mensagem pronta e a pessoa escolhe o contato.
  whatsapp: '',

  // Usuários sem @. Vazio: aparece um espaço reservado, sem link.
  instagram: '',
  tiktok: '',

  // Endereço como você digitaria no Google Maps.
  // Exemplo: 'Rua das Flores, 100, Centro, São Paulo'. Vazio: espaço reservado.
  endereco: '',

  // Fotos dos trabalhos. Coloque os arquivos em public/fotos/ e liste aqui.
  // Exemplo: [{ arquivo: 'francesinha.jpg', descricao: 'Francesinha em unha oval' }]
  // Enquanto estiver vazio, aparecem quadros com o nome da marca.
  fotos: [] as { arquivo: string; descricao: string }[],
};

/** Horário de funcionamento. Trocar "00h às 00h" pelos horários reais. */
export const horarios = [
  { dia: 'Segunda a sexta', hora: '00h às 00h' },
  { dia: 'Sábado', hora: '00h às 00h' },
  { dia: 'Domingo', hora: 'Fechado' },
];

/** Tabela de serviços. Trocar "R$ 00" pelos valores reais. */
export const servicos = [
  { nome: 'Esmaltação em gel', preco: 'R$ 00' },
  { nome: 'Alongamento', preco: 'R$ 00' },
  { nome: 'Manutenção', preco: 'R$ 00' },
  { nome: 'Francesinha', preco: 'R$ 00' },
  { nome: 'Unha decorada', preco: 'R$ 00' },
];

/** Monta o link do WhatsApp com a mensagem já escrita. */
export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
