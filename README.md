# nailsDesign

Site de uma página para uma empreendedora de unhas. Sem fotos: tudo que aparece é
desenhado por código, em 3D ou SVG.

## Plano

| Seção | O que a visitante faz |
| --- | --- |
| Início | Cinco unhas soletram "nails". Ela escolhe um esmalte e pinta com o pincel. |
| Sobre | Vê as quatro camadas de uma unha se abrirem ao rolar a página. |
| Catálogo 3D | Combina 8 modelos, 5 formatos e 8 esmaltes e gira o resultado. |
| Resultados | Arrasta o divisor entre antes e depois (simulação, não foto). |
| Agendar | Envia a combinação escolhida como mensagem pronta no WhatsApp. |

**Direção visual:** fundo azul gelo e texto vinho, sempre discretos. A cor de destaque
é o esmalte escolhido, que muda no site inteiro. Títulos em Shrikhand, que lembra
letra pintada com pincel; textos em Hanken Grotesk.

## Tecnologias

- **Astro**: gera HTML pronto, com pouco JavaScript.
- **Tailwind CSS 4**: estilos e tokens de cor e tipografia.
- **Three.js**: unhas, pincel e materiais em 3D.
- **GSAP**: sequência de pintura, troca de modelos e animação de rolagem.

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
| WhatsApp e Instagram | `src/config/site.ts` |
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
  lib/tres-d/   malha, luz, materiais, pintura e pincel
  scripts/      comportamento de cada seção
  components/   HTML de cada seção
```
