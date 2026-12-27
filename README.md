# nailsDesign

Site de uma página para uma empreendedora de unhas, com hora marcada.

## Seções

| Seção | O que tem |
| --- | --- |
| Início | Vídeo, marca, uma frase e o botão de agendar. |
| Serviços e valores | Lista de serviços com preço. |
| Monte a sua unha | Prévia em 3D: 8 modelos, 5 formatos e 8 cores. |
| Antes e depois | Divisor de arrastar (simulação em 3D). |
| Horário e local | Dias, horários e mapa do Google. |
| Redes | Instagram e TikTok. |
| Agendar | Nome e período, com o pedido pronto no WhatsApp. |

## Antes de divulgar

Preencha em `src/config/site.ts`: WhatsApp, Instagram, TikTok, endereço, horários
(hoje "00h às 00h") e preços (hoje "R$ 00"). Com o endereço preenchido, o mapa do
Google aparece sozinho no lugar do espaço reservado.

**Trocar o vídeo:** substitua os arquivos de `public/video/` mantendo os nomes. Há
uma versão deitada e uma em pé (`-celular`), cada uma em `.mp4`, `.webm` e uma capa
`.jpg`.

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
| Contatos, endereço, horários e preços | `src/config/site.ts` |
| Cores, formatos e modelos | `src/data/catalogo.ts` |
| Antes e depois | `src/data/resultados.ts` |
| Textos das seções | `src/components/` |
| Paleta e fontes | `src/styles/global.css` |
| Desenho de cada modelo 3D | `src/lib/tres-d/acabamentos.ts` |

## Organização

```
src/
  config/       dados do negócio
  data/         listas do catálogo e dos resultados
  lib/          estado compartilhado e contorno da unha
  lib/tres-d/   malha, luz e materiais das unhas
  scripts/      comportamento de cada seção
  components/   HTML de cada seção
```
