# Estratégia de testes e acessibilidade

Este documento define a estratégia geral. A etapa 02 já configura Vitest/Testing Library, Playwright, ESLint, Prettier, TypeScript e build; as experiências futuras ampliam essa cobertura. Evidências e comandos efetivamente executados ficam em [STATE.md](../../STATE.md).

## Camadas

| Camada | Ferramenta prevista | Evidência exigida |
| --- | --- | --- |
| Domínio | Vitest | Fixtures calculadas manualmente, transições, erros, invariantes e determinismo |
| Integração | Vitest e testes de componentes conforme necessidade | Controle altera motor, trace atualiza visual/tabela, reset e persistência funcionam |
| E2E | Playwright | Jornada aprender → prever → experimentar → desafio → retomar com teclado |
| Estática | ESLint, TypeScript e Vite | Lint, typecheck e build sem erros |
| Backend futuro | Pytest | Contratos, validação e limites de isolamento, apenas quando existir backend |
| Documentos | Verificador local e revisão humana | Links internos existentes, arquivos obrigatórios, coerência de requisitos/versões, diff sem whitespace |

## TDD e oráculos

Especificar entradas e trace esperado antes de implementar cada motor, ver teste falhar, implementar e refatorar. Para FCFS, chegadas A=0/B=1 e bursts A=3/B=2 devem produzir A em [0,3), B em [3,5), espera 0/2 e resposta 0/2. Em RR quantum 1, mesmos processos devem concluir B em 4 e A em 5 sob a convenção da arquitetura; espera 2/1 e resposta 0/0. Usar esses cálculos como oráculo independente, além dos casos de CPU ociosa, empates, único processo, entrada vazia, quantum inválido e limite de passos.

Testar conservação do serviço, ausência de execução antes da chegada, determinismo com seed e métricas não negativas. Integração deve verificar que mudar quantum realmente altera resultados e que reset remove eventos antigos. Não testar apenas texto fixo ou detalhes de implementação. Falhas descobertas ganham regressão quando significativa.

## Acessibilidade

Meta: [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Mapear critérios pertinentes nas revisões: alternativas não textuais, relações semânticas, contraste, reflow, teclado, ordem/visibilidade de foco, nomes acessíveis, mensagens de erro e status.

Playwright com axe-core pode detectar problemas automáticos, sem substituir revisão manual: percorrer toda jornada por teclado, verificar ausência de armadilhas, salto para conteúdo, retorno de foco em diálogos, tabelas equivalentes aos gráficos e leitor de tela (NVDA/Firefox ou VoiceOver/Safari, conforme disponibilidade registrada). Cor nunca é a única indicação; respeitar movimento reduzido, pausar animações e limitar anúncios de eventos para não sobrecarregar leitor de tela. Validar zoom até 400%, contraste AA e alvos de interação conforme critérios aplicáveis.

Gate: zero violações automáticas sérias/críticas nas telas cobertas, mais checklist manual com evidências e pendências. Isso não permite declarar conformidade integral apenas pelo axe. Tela que não permite concluir a jornada por teclado bloqueia release.

## Responsividade, desempenho e segurança

Testar 360/768/1280 CSS px, orientações retrato/paisagem, toque e teclado; sem perda de ações ou overflow da página. Gráficos podem ter região rolável rotulada e representação tabular. Rodar jornadas nos três motores Playwright e registrar versões.

Medir RNF06 em bancada declarada (hardware, SO, browser, build e cenário); ajustar processamento fatiado/worker se necessário. Testar cancelamento, storage cheio/indisponível, importação acima de limite, versão desconhecida e strings de marcação tratadas como texto. Usar fixtures sintéticas, não dados sensíveis reais.

## CI e política de conclusão

Na etapa de scaffold criar GitHub Actions com permissões mínimas, instalação reproduzível por lockfile e gates de lint/typecheck/unitários/build; ampliar integração e E2E junto às funcionalidades. PRs de documentação não devem instalar toda a aplicação sem necessidade. Falhas bloqueiam conclusão da etapa correspondente; verificações indisponíveis devem ser registradas como não executadas, com impacto, nunca como aprovadas. Revisão manual de conteúdo e acessibilidade acompanha as automáticas.

## Matriz adicionada na etapa 06 — Process Manager

- Domínio/composição: PID/TID únicos, PPID/árvore, estados e agregação de threads, uma entidade por tick, CPU acumulada, política FIFO determinística, bloqueio/evento correto, suspensão/retomada, wait/coleta, zumbi/adoção, init protegido e status único por filho.
- Fronteiras: ações desconhecidas/parâmetros inválidos, estado agregado inconsistente/cíclico, IDs ativos/status coletados sem reutilização, registros máximos, ticks máximos, orçamento UTF-8 do journal/export, janela de eventos/IDs sequenciais, replay idêntico, versões/JSON malformado e falha tardia atômica. Imutabilidade e notificação só no commit; isolamento livre/integrado.
- Testing Library: árvore/tabela/propriedades derivadas do mesmo store; término libera wait e coleta; exercício de lentidão usa o motor e reinicia contadores. Schema recusa rótulo de simulador sem adaptador funcional conhecido.
- Playwright em Chromium/Firefox/WebKit: criação com threads, seleção por teclado, ações conforme estado, evento incorreto/correto, espera/zumbi/órfão, filtros sem mudança de CPU, suspensão e progresso, duas vistas da sessão integrada e modo livre preservado, erro de import sem perda, aula funcional. Regressões completas das etapas anteriores continuam no mesmo comando.
- Axe e layout em claro/escuro, reduced motion e 360/768/1440 px; tabelas e timeline têm scroll próprio. Inspeção das capturas reais complementa a automação. Não equivale a auditoria completa com leitor de tela ou validação pedagógica com estudantes.

Os comandos existentes `npm run check` e `npm run test:e2e` incluem esses casos sem dependências novas. O domínio/stores continuam compilados sem DOM e sem imports React; CI permanece somente leitura e executa os mesmos gates. Evidências/resultados observados são registrados em STATE.md, sem presumir CI remota.

## Matriz adicionada na etapa 07 — CPU scheduling

Oráculos manuais independentes para as seis políticas com P1=(0,5), P2=(1,3), P3=(2,1), prioridades 3/2/1 e RR quantum 2. Conferir sequências completas e conclusões, não apenas snapshots. Propriedades em outras cargas determinísticas: conservação de serviço, execução após chegada, espera igual aos ticks observados na fila sem I/O, utilização, resposta, eventos sequenciais e replay idêntico.

Bordas: ociosidade inicial/intermediária, chegada simultânea, empate por chegada/ID, SRTF/prioridade preemptiva, chegada no limite de quantum antes da reinserção, conclusão nesse limite sem reinserção, quantum inválido, entrada vazia/extra/duplicada, 101 tarefas e limite extremo de 100 tarefas/10.000 ticks com métricas incompletas indisponíveis. Store: comparação imutável da mesma carga e falha atômica, cursor/retrocesso/reset/troca de cenário.

Integração: uma thread por tick durante preempção, budget adicional sem zerar CPU passada, blocked/suspended preservados, wait/coleta na conclusão, v2/v3 import/export/replay, burst/PID inválidos sem commit, novo não admitido automaticamente e remoção/reentrada de fila mesmo sem tick intermediário. UI/E2E: edição, seis resultados, quantum condicional, métricas/Gantt sincronizados, comparação, teclado, cenários/limite/vazio, aula e integração separada do playground.

Mesmos comandos check/E2E; Chromium/Firefox/WebKit, axe, temas, reduced motion e 360/768/1440 px. Leitor/galeria carregados por rota exigem regressões de navegação, foco de diálogo e retomada de aula. Capturas reais inspecionadas complementam a automação; não se afirma auditoria manual completa com leitor de tela nem validação pedagógica com estudantes.
