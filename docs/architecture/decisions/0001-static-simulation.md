# ADR 0001 — Aplicação estática e simulação local

Data: 2026-12-28. Estado: aceita para o planejamento, conforme requisitos da autora; implementação pendente.

## Contexto

A primeira versão precisa ensinar por experimentação sem backend, containers ou VMs. Acesso direto ao kernel/processos reais não é capacidade de uma página web comum.

## Decisão

Usar React/TypeScript/Vite e CSS inicialmente, conteúdo local revisado e motores puros determinísticos. Persistir progresso local por adaptador, com fallback em memória. Separar apresentação, estado e domínio. Adotar hash routes para hospedagem estática simples e SVG com alternativa textual. Acrescentar dependências apenas por necessidade demonstrada.

## Alternativas

Backend/VM facilitaria experiências reais, mas aumenta custo e superfície de execução e viola o requisito inicial. Um catálogo apenas textual simplifica entrega, mas não satisfaz objetivos de experimentação. Um emulador completo seria mais amplo, porém caro e desnecessário para a primeira fatia.

## Consequências

Resultados são de modelos didáticos explicitados, não medições do Linux. Progresso é pessoal e adulterável. Execução de C e integração real com sistema exigirão nova decisão de isolamento. Build estático não garante offline, nem elimina riscos de conteúdo ou dependências.
