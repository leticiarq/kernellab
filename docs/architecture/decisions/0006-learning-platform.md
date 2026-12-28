# ADR 0006 — Catálogo validado e prática local

Data: 2026-12-28. Estado: implementada, resultados em STATE.md.

As aulas anteriores estavam ligadas a componentes React. A autora pede conteúdo independente da UI, trilha gradual, Markdown seguro e prática além de um quiz. Escolhemos JSONs por aula e contrato TypeScript/runtime compartilhado, com schema/links bloqueando o build. React apenas interpreta seções, diagramas, exercícios e comparações.

React Markdown com HTML ignorado e URLs restritas evita injetar HTML; unified/remark-parse também interpreta links para a validação. Uma regex de Markdown, MDX executável ou HTML bruto criariam divergência entre autoria e renderização. Nenhum CMS/backend/serviço pago é necessário.

Progresso local tem schema/chave exclusivos, snapshots congelados e fallback em memória. Critérios de participação são explícitos e não certificam a anotação semântica. Fichas anteriores do Explorer ficam acessíveis, mas são identificadas como referências contextuais e vinculadas a aulas canônicas. Conteúdo não existente segue planejado.

Consequências: adicionar conteúdo exige passar o contrato e a revisão pedagógica; IDs estáveis precisam de migração se mudarem. Memória/processos/boot ainda usam atividades conceituais declaradas. Cada etapa de simulador deverá concluir a integração de suas aulas. Guia: [Learning](../learning-platform.md).
