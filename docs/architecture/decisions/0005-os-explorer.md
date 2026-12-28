# ADR 0005 — Explorer com traces educacionais declarativos

Data: 2026-12-28. Estado: implementada, validação local registrada em STATE.md.

O motor da etapa 02 implementa relógio, não processos/arquivos. A autora autoriza traces educacionais para ensinar aplicação → kernel → hardware. Implementar oito cenários declarativos e player puro, com fonte educational/version 1 e limites explícitos, em vez de fingir eventos de mecanismos ausentes.

Usar reducer de transições determinísticas e frames de histórico, sem novo singleton/persistência ou mudança do schema de SessionStore. Timer da UI apenas solicita avanço; regras e condições de falha ficam no domínio. Diagramas em HTML semântico e botões nativos são selecionáveis por teclado sem animação ou biblioteca de grafos. Detalhes/aulas e timeline derivam do mesmo cenário.

Alternativas rejeitadas: texto fixo que ignora parâmetros, execução de comandos reais, atribuir eventos de clock a syscalls, introduzir todos os subsistemas antes de ensinar arquitetura ou chamar o desenho de trace Linux. Boot e comparações são modelos com variações declaradas.

Consequências: resultado é previsto pelo modelo, não medido. Retrocesso restaura a projeção, não desfaz efeitos reais. Vincular eventos reais exige novo projetor tipado, proveniência e revisão versionada, descritos em [OS Explorer](../os-explorer.md). Identidade visual e pendências dos assets permanecem as da etapa anterior.
