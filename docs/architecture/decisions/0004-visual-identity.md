# ADR 0004 — Identidade visual e componentes acessíveis

Data: 2026-12-28. Estado: implementada com assets oficiais pendentes.

A autora estabelece o manual KernelLab como referência mandatória. Apenas KernelLab.png foi localizado; a cópia original foi preservada em docs/design/reference. A direção escolhida é Camadas e núcleo, com superfícies blush, texto ameixa e acentos rosé/sálvia, serifada editorial e interface sans.

Adotar tokens semânticos claros/escuros e adaptar os tons de texto para AA, mantendo os acentos visuais. Fontes são stacks locais com fallback, sem serviço externo. Logo e favicon não serão recriados a partir do raster: wordmark temporário até receber assets isolados oficiais. Guia e pendências em [identidade](../../design/identity.md).

Componentes React nativos, dialog HTML e tabs com teclado evitam novas dependências. Tema é estado de apresentação com persistência protegida. Sessões continuam no mesmo motor e sobem à raiz do App para preservar contexto entre rotas; o terminal é um adaptador fechado para quatro ações do modelo. Não executa shell. A galeria usa dados reais do relógio atual e identifica padrões futuros como exemplos.

Consequências: fontes e símbolo ainda não têm fidelidade final; screenshots e contraste devem ser revistos após incorporar os assets. Não confundir padrões de interface com implementação de todos os módulos educacionais.
