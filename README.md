# nailsDesign

Site de uma página para uma empreendedora de unhas, com hora marcada.

## Seções

| Seção | O que tem |
| --- | --- |
| Início | Uma frase, o botão de agendar e o vídeo. |
| Serviços e valores | Lista de serviços com preço. Tocar em um já o deixa escolhido no pedido. |
| Escolha um modelo | 8 modelos com miniatura, 7 cores e prévia em 3D. |
| Resultados | Fotos dos trabalhos, Instagram e TikTok. |
| Horário e local | Dias, horários e mapa do Google. |
| Agendar | Serviço, período e nome, com o pedido pronto no WhatsApp. |

No celular, um botão "Agendar horário" acompanha a rolagem.

## Antes de divulgar

Preencha em `src/config/site.ts`: WhatsApp, Instagram, TikTok, endereço, horários
(hoje "00h às 00h") e preços (hoje "R$ 00"). Com o endereço preenchido, o mapa do
Google aparece sozinho no lugar do espaço reservado.

**Fotos dos trabalhos:** coloque os arquivos em `public/fotos/` e liste em `fotos`, no
mesmo `src/config/site.ts`. Enquanto a lista estiver vazia, aparecem quadros com o
nome da marca.

**Trocar o vídeo:** substitua `abertura.mp4`, `abertura.webm` e `capa.jpg` em
`public/video/`, mantendo os nomes. O formato ideal é em pé (4:5).

## Tecnologias

- **Astro**: gera HTML pronto, com pouco JavaScript.
- **Tailwind CSS 4**: estilos e tokens de cor e tipografia.
- **Three.js**: unhas e materiais em 3D.
- **GSAP**: animação da troca de modelos.

## Como rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:4321
npm run check    # confere os tipos
npm run build    # gera a versão final em dist/
```

## Onde mexer

| Quero mudar | Arquivo |
| --- | --- |
| Contatos, endereço, horários, preços e fotos | `src/config/site.ts` |
| Cores e modelos (as miniaturas ficam em `public/modelos/`) | `src/data/catalogo.ts` |
| Textos das seções | `src/components/` |
| Paleta e fontes | `src/styles/global.css` |
| Desenho de cada modelo 3D | `src/lib/tres-d/acabamentos.ts` |

## Organização

```
src/
  config/       dados do negócio
  data/         lista de modelos e cores
  lib/          estado compartilhado
  lib/tres-d/   malha, luz e materiais das unhas
  scripts/      comportamento de cada seção
  components/   HTML de cada seção
```
