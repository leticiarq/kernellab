# Requisitos e escopo funcional

Todos os requisitos são planejados. A coluna Etapa indica a primeira entrega prevista; não representa implementação atual. Critérios globais de release constam no [roadmap](../../ROADMAP.md).

## Módulos e requisitos funcionais

| ID / módulo | Comportamento e verificação de aceite | Etapa |
| --- | --- | --- |
| RF01 Learning | Trilha de processos com objetivos, pré-requisitos e unidade completa; prever antes de executar e receber explicação após a tentativa | v0.2 |
| RF02 OS Explorer | Selecionar hardware, kernel, processos e chamadas de sistema; destacar relações e abrir explicação contextual; mesma informação em lista acessível | v0.2 |
| RF03 Playground | Configurar chegadas, durações, quantum e política FCFS/RR; avançar, executar, pausar, reiniciar e comparar traces calculados | v0.2 |
| RF04 Laboratories | Roteiro com cenário, objetivo, ações permitidas, evidências e reset; alterações em permissões afetam acesso no sistema de arquivos simulado | v0.4 |
| RF05 Challenges | Avaliar solução pelo estado/evidências e justificativa; tentativa incorreta dá feedback útil e permite repetição | v0.3 |
| RF06 Knowledge Base | Buscar e filtrar glossário e referências por tema; abrir unidade relacionada; mostrar ausência de resultados | v0.3 |
| RF07 Explore My System | Exibir apenas capacidades declaradas pelo navegador com origem e limitações; importar relatório explicitamente escolhido, validar e mostrar prévia local | v0.5 |
| RF08 My Progress | Registrar conclusão por critérios, retomar, exportar/importar progresso versionado e apagar dados locais; falha de armazenamento não bloqueia aprendizagem | v0.3 |
| RF09 Memória | Traduzir endereços em páginas/quadro e comparar substituição FIFO/LRU com faltas calculadas; declarar ausências de TLB e detalhes reais quando não modelados | v0.4 |
| RF10 Investigação | Analisar logs sintéticos, ordenar eventos e justificar hipótese e mitigação com evidências; gabarito não confunde hipótese com certeza | v0.5 |

## Requisitos não funcionais

| ID | Critério verificável |
| --- | --- |
| RNF01 Estático | Build servível como arquivos estáticos; jornadas principais sem API, VM ou container; acesso direto às rotas funciona na hospedagem escolhida |
| RNF02 Reprodutibilidade | Mesmo cenário, versão de modelo e seed produzem trace/métricas idênticos; fixture de referência e invariantes passam |
| RNF03 Acessibilidade | Meta WCAG 2.2 AA; teclado completo, foco visível, texto equivalente a gráficos, movimento reduzido; auditoria automática sem violações sérias/críticas e revisão manual documentada |
| RNF04 Responsividade | Jornadas em 360, 768 e 1280 CSS px sem perda de controles ou rolagem horizontal da página; gráfico largo tem região rolável e tabela |
| RNF05 Privacidade | Sem telemetria, conta ou upload padrão; importações só por seleção explícita; apagar progresso remove apenas chaves KernelLab |
| RNF06 Desempenho | Na bancada documentada, cenário de 100 processos e até 10.000 passos termina em até 2 s; cancelar execução responde em até 200 ms; medir, não presumir |
| RNF07 Qualidade | CI executa lint, typecheck, testes e build; motores não importam React/DOM; dependências e licenças revisadas |
| RNF08 Integridade pedagógica | Todas as unidades atendem ao contrato de conteúdo, com revisão técnica e limites do modelo; nenhuma alegação de execução Linux sem execução real |
| RNF09 Compatibilidade | Jornadas principais verificadas nos motores Chromium, Firefox e WebKit do Playwright; versões e ambiente registrados |
| RNF10 Robustez | Entradas inválidas, storage indisponível e limites de passos geram feedback sem travar interface nem perder estado válido |

## Prioridade e dependências

RF01–03 e RNF01–04/07–10 sustentam a primeira fatia. RF08 depende de contrato versionado de persistência; RF04/RF09 dependem de motores testados; RF07/RF10 exigem revisão de importação e privacidade. Sem simulação funcional e avaliação aplicada, não declarar v1.0 pronta. Backend, SQLite, execução C e sincronização permanecem fora de v1.x estática.
