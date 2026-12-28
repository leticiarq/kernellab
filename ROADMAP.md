# Roadmap incremental

Planejamento em 2026-12-28. Etapas 00/01 documentais e 02 / v0.1 de fundação estão concluídas localmente; algoritmos e módulos educacionais completos continuam planejados. Cada etapa usa branch própria, atualiza este arquivo e STATE.md e entrega o relatório de AGENTS.md. Sem datas artificiais ou promessa de escopo concluído.

| Etapa / versão | Entrega e dependências | Critérios de aceite verificáveis | Estado |
| --- | --- | --- | --- |
| 00/01 — Planejamento | Regras permanentes, produto, arquitetura, segurança, testes e ADRs | Todos os documentos solicitados presentes; oito módulos e requisitos rastreáveis; três diagramas Mermaid; licença pendente explícita; links locais e diff verificados | Concluída documentalmente |
| 02 / v0.1 — Fundação | React/TS/Vite, CSS, navegação acessível, contratos de conteúdo e motor; depende de 01 | Build estático sem API; hash routes em subdiretório e página desconhecida testadas; lint/typecheck/unitários/build na CI; teclado e 360/768/1280 px revisados; recursos futuros não aparecem como ações prontas | Concluída localmente |
| 02-V — Identidade visual | Tokens claro/escuro, shell responsivo, componentes e padrões; depende de 02 | Galeria interativa; rotas reais; contraste e teclado; 360/768/1440 px; screenshots comparadas com referência; logo/favicon/fontes oficiais recebidos para fidelidade final | Interface validada localmente; assets finais pendentes |
| 03 / v0.2 — Primeira fatia | RF01–03, processos FCFS/RR; depende de 02 | Unidade completa revisada; explorar por teclado/lista; configurar/step/run/pause/reset funcionais; oráculos/invariantes passam; métricas calculadas; fluxo E2E e desempenho RNF06 medidos | Planejada |
| 04 / v0.3 — Aprender e retomar | RF05/06/08; depende de 03 | Desafio avalia evidências com feedback; busca e vazio funcionam; progresso persiste, exporta/importa/apaga com validação; falha de storage coberta; E2E retoma sessão | Planejada |
| 05 / v0.4 — Memória e administração | RF04/09; depende de 04 | Paginação FIFO/LRU e permissões virtuais com testes independentes; laboratórios têm reset e evidências; comandos desconhecidos rejeitados; nenhuma chamada ao host | Planejada |
| 06 / v0.5 — Investigação e sistema | RF07/10; depende de 05 e revisão de importação | Logs sintéticos e rubrica de hipótese/evidência; dados do navegador identificados com limitações; importação local com tamanho/schema/prévia; nenhuma transmissão de relatórios; casos inválidos testados | Planejada |
| 07 / v1.0 — Consolidação estática | Depende de 02–06, revisão pedagógica e decisão de licença | Oito módulos atendem RF01–10; RNF01–10 verificados com evidências; sem defeitos bloqueantes; auditoria manual de acessibilidade e três browsers; canal de segurança e hospedagem verificados; licença escolhida pela autora e inventário de terceiros revisado | Planejada |
| Pós-v1 — Expansões opcionais | Novas trilhas, C isolado, FastAPI/SQLite somente por nova etapa autorizada | ADR e modelo de ameaças revisados, isolamento e limites demonstrados antes de execução real; versão estática continua utilizável independentemente | Sem compromisso de implementação |

Critério transversal: cada unidade deve cumprir o modelo educacional; dados sintéticos são identificados e funcionalidades calculam os resultados. Não promover etapa com botões inertes, alegações técnicas falsas ou validações obrigatórias pendentes sem explicitar bloqueio. Datas, escopo detalhado das trilhas futuras e eventuais mudanças de prioridade serão revisados com evidências da etapa anterior.

Próxima etapa recomendada: 03, primeira fatia educacional de processos e escalonamento FCFS/RR. A decisão de licença continua pendente e deve ocorrer antes de contribuições externas/distribuição, no máximo como gate de v1.0.
