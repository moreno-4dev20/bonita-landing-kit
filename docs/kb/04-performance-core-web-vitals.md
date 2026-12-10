# 04 — Desempenho e Core Web Vitals

## Métricas e metas (percentil 75 de usuários reais)

- **LCP** (maior elemento visível) **≤ 2,5 s** · **INP** (resposta a interações) **≤ 200 ms** · **CLS** (estabilidade visual) **≤ 0,1**.
- Medir em **dados de campo** quando houver (relatório de experiência do Chrome) e em **laboratório** (Lighthouse/PageSpeed) para depurar. Meta de projeto: **PageSpeed (celular) ≥ 85**.

## Imagens (maior ganho em sites de catálogo)

- Formatos modernos (**AVIF/WebP**), **tamanhos responsivos** (`srcset`/`sizes`), **largura e altura (ou aspect-ratio)** para evitar saltos.
- Imagem principal da dobra: **prioridade alta** (`priority`) e sem lazy; as demais, **lazy**.
- Orçamento: hero ≤ ~150 KB; miniaturas ≤ ~40 KB. Comprima na origem, não só no navegador.
- Nunca carregar imagem de origem externa sem controle; sem GIF animado pesado.

## Fontes

- Self-host com `next/font`; **subset** (latim), `display: swap`, poucas famílias e pesos (≤ 4 arquivos).
- Pré-carregue só o essencial.

## JavaScript

- **Menos JS no cliente**: Server Components, `'use client'` só nas folhas; carregue sob demanda (`dynamic`) o que não é crítico; evite bibliotecas grandes por conveniência (datas, utilitários, ícones: importe só o necessário).
- Evite trabalho longo na thread principal (quebre tarefas, adie o que não é urgente); tratadores de evento leves (INP).
- **Scripts de terceiros** (analytics, chat, mapas): só os necessários, com `defer`/carga tardia; prefira **link** ou imagem estática de mapa em vez de iframe pesado.

## CSS e layout

- CSS enxuto (Tailwind purga); evite **layout shift**: reserve espaço para imagens, anúncios, banners e fontes; não injete conteúdo acima do que o usuário vê.
- Animações só com `transform`/`opacity`.

## Rede e cache

- CDN, **cache longo** com nomes de arquivo versionados para estáticos; compressão (Brotli/gzip); HTTP/2+.
- Páginas estáticas (SSG) sempre que possível; rotas de API leves.

## Como medir e vigiar

1. Lighthouse/PageSpeed em **celular** (rede 4G simulada).
2. **Lighthouse CI** no pipeline com limites (falha o build abaixo da meta).
3. Revisar o **analisador de bundle** a cada nova dependência.

## Checklist de revisão

- [ ] LCP é uma imagem com `priority`, otimizada e com tamanho correto?
- [ ] Todas as imagens têm dimensões/aspect-ratio? CLS ≤ 0,1?
- [ ] Fontes com subset e poucos pesos?
- [ ] JS inicial enxuto? Algo que poderia ser Server Component?
- [ ] Scripts de terceiros justificados e adiados?
- [ ] Cache e compressão configurados?

## Quando não aplicar

Não otimize no escuro: **meça primeiro**. Sacrifique um ganho pequeno de performance se ele custar acessibilidade ou clareza.
