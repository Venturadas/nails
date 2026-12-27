/**
 * CONFIGURAÇÃO DO NEGÓCIO
 * Tudo que muda de uma empreendedora para outra fica aqui, para ninguém
 * precisar procurar telefone ou link no meio do código.
 */
export const site = {
  nome: 'nailsDesign',
  descricao:
    'Pinte, escolha o formato e monte a sua próxima unha em 3D antes de sentar na cadeira.',

  // Só números, com código do país e DDD. Exemplo: '5511999999999'.
  // Vazio: o WhatsApp abre com a mensagem pronta e a pessoa escolhe o contato.
  whatsapp: '',

  // Usuário sem @. Vazio: o link do Instagram não aparece no rodapé.
  instagram: '',
};

/** Monta o link do WhatsApp com a mensagem já escrita. */
export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
