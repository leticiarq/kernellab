# ADR 0003 — Contrato mínimo de sessões e relógio

Data: 2026-12-28. Estado: implementada na etapa 02.

A fundação antecede FCFS/RR e implementa apenas tick determinístico. TypeScript puro, snapshots recursivamente congelados e Result discriminado permitem testar a lógica sem UI. SessionScope explicita compartilhamento integrado; instâncias independentes não usam singleton. React usa useSyncExternalStore; armazenamento é adaptador opcional com erros tratados.

Escolhemos hash routes e assets relativos para GitHub Pages em subdiretório, sem deploy nesta etapa. Router pequeno cobre duas rotas e 404; biblioteca será reconsiderada quando houver rotas aninhadas/complexas. Eventos usam ID de cenário+sequência e retenção limitada; replay v1 reconstrói apenas ticks. Não é um log de auditoria persistente nem implementação de escalonamento Linux. Reutilizar IDs após reset é deliberado e documentado.

Alternativas descartadas: estado duplicado na UI, singleton global, relógio de parede nas regras, plugin de execução dinâmica e implementação antecipada de todos os algoritmos. Mudanças de ações/subsistemas exigem revisão de schema e replay. Limites e guia constam em [foundation.md](../foundation.md).
