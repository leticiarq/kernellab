# Estado do KernelLab

Atualização: 2026-12-28. Etapa: **07-S — escalonamento de CPU**. Branch: `feat/07-cpu-scheduling`. Base: `8fd8f3f`, com etapa 06 completa. PR #7 consultado no início: mergeado, sem comentários/reviews. Memória da etapa 08 e MLQ/MLFQ permanecem futuros.

## 1. Resumo da implementação

Motor determinístico com FCFS, SJF não preemptivo, SRTF, Round Robin e prioridade com/sem preempção. Recebe tarefas declaradas, valida limites e calcula trace por tick, fila, ociosidade, fatias [start,end) e métricas projetadas do mesmo histórico. Sem I/O, custo de contexto ou scheduler Linux real no playground.

`/#/scheduling` oferece carga editável, algoritmo/quantum condicional, passo/voltar/reset/execução completa, Gantt com escala/tabela textual, CPU/fila/explicação, métricas, cenários guiados e carga livre. Comparação lado a lado usa a mesma carga sem alterá-la; editar limpa resultados anteriores.

Process Manager compartilha o seletor e pode configurar política/orçamentos adicionais por processo. Bloqueados/suspensos e threads preservados; preempção mantém CPU única e conclusão usa término/wait/coleta existentes atomicamente. Export configurado v3, replay v2 legado preservado. Aula de escalonamento completa com experimento funcional próprio; catálogo agora tem oito aulas e 35 termos. Leitor/galeria carregados por rota, sem novas dependências.

## 2. Arquivos criados e modificados

Criados: `frontend/src/domain/scheduling/{types,validation,decision,engine,configuration,integrated}.ts`, `simulators/SchedulingStore.ts`, `content/schedulingScenarios.ts`, `app/scheduling.css`, `visualizations/ScheduleGantt.tsx`; componentes em `features/scheduling/{PolicyFields,TaskEditor,SchedulePlayback,ScheduleResult,SchedulingPlayground,ProcessSchedulerPanel,SchedulingLessonLab}.tsx`.

Conteúdo novo em `content/learning/lessons/escalonamento-de-cpu.json`. Testes novos `tests/scheduling.test.ts`, `tests/integratedScheduling.test.ts`, `tests/SchedulingUI.test.tsx` e `e2e/scheduling.spec.ts`. Guia `docs/architecture/cpu-scheduling.md`, ADR 0008 e duas capturas `docs/design/screenshots/scheduling-{light-1440,dark-360}.png`.

Modificados: tipos comuns/freeze; composição/ações/tipos/preempção/serialização de processos e ComputerStore; App/styles/Home; Process Manager/propriedades/inspetor; schema/tipos/renderer de experimentos; catálogo/glossário e aulas de processos/lentidão. Documentação README/ROADMAP/STATE, overview/foundation/process-manager/learning-platform, índice ADRs, threat-model, strategy e índice das capturas atualizados. AGENTS/CLAUDE permanecem compatíveis. Package.json, lockfile e CI não exigiram mudanças. Inventário exato nos commits.

## 3. Decisões técnicas

[ADR 0008](docs/architecture/decisions/0008-cpu-scheduling.md) e [contrato completo](docs/architecture/cpu-scheduling.md):

- Uma CPU, tempos inteiros e custo de troca zero. Menor prioridade numérica (-20–19) é mais urgente. Desempate por chegada e ID ASCII textual; P10 precede P2. Filas FCFS/RR preservam quem já aguardava; chegadas simultâneas são ordenadas antes da admissão.
- No limite: conclusão anterior, chegadas, reinserção após quantum se não concluiu, escolha/preempção e execução [t,t+1). Tarefa concluída não volta à fila. Fila do tick é após escolha, sem CPU. Fatias adjacentes iguais são agrupadas; trace mantém limites de quantum.
- Motor puro valida 1–100 tarefas, chegada 0–9999, burst 1–10.000, quantum RR 1–10.000 e horizonte 1–10.000. Recusa extras, vazio, duplicações e inválidos antes de simular. Se o horizonte impede conclusão, status limited e métricas pendentes ausentes. MLQ/MLFQ não foram implementados nem disponibilizados como controles.
- `simulate` calcula trace limitado antes da reprodução; `project` deriva o prefixo observado. SchedulingStore publica resultados profundamente congelados e cursor; UI não reimplementa escolha, filas ou métricas. Comparação aceita somente política/quantum e copia a mesma carga; falha não troca resultados válidos. Não há timer automático: controles percorrem o trace calculado.
- Turnaround = conclusão−chegada; resposta = primeira execução−chegada; espera = turnaround−burst apenas sem I/O/custo extra. Utilização = ticks úteis / intervalo desde zero, incluindo idle inicial; throughput = concluídos / intervalo. Razão em zero ticks é indisponível. Médias rotuladas usam concluídos; resposta pode ser conhecida antes da conclusão, sem inventar espera/turnaround finais.
- Integração opt-in com `scheduler.configure`: orçamentos adicionais padrão/por PID vivo. Aplicar inicia nova época sem modificar estados ou zerar CPU passada. Novos processos recebem padrão ao sincronizar tick, mas não são iniciados automaticamente. SJF integrado escolhe pelo restante declarado, sem estimar episódios futuros de I/O.
- Bloqueio/suspensão conserva orçamento; fila remove inelegíveis a cada ação, inclusive suspensão/retomada sem tick entre elas. Reentrada segue quem já aguardava; perder CPU por bloqueio/suspensão reinicia rodada de quantum na próxima seleção. Uma thread elegível pode manter o processo elegível. Preempção devolve a thread anterior a pronto; somente uma recebe CPU por tick. Orçamento do processo inteiro esgotado termina suas threads e compõe adoção/wait/coleta com CPU/relógio.
- Modo integrado não recebe as métricas finais sem I/O, pois tempo bloqueado não é espera pronta. Sua janela mostra até 200 intervalos reais da sessão. Playground e aula têm stores independentes; não copiam tarefas para a sessão integrada.
- `kernellab.computer` v3 identifica ação de configuração, sem reinterpretar v2/FIFO provisório. v2 com ação nova e v3 sem configuração são rejeitados. Replay inclui ticks legados antes da primeira configuração. Reset completo remove configuração e recria execução v2; formatos v1 do relógio permanecem. Limites de journal/bytes herdados preservados.
- UI limita DOM por painel a 200 fatias/100 ticks recentes; métricas usam o prefixo inteiro e retrocesso permite observar janelas anteriores. Gantt tem escala proporcional, labels, idle textual e alternativa tabular. Edição limpa trace e exige aplicar de novo. A configuração aplicada é retomada ao voltar à rota enquanto a aplicação continua aberta.
- Leitor/galeria usam import dinâmico com fallback acessível, separando Markdown compartilhado. Build final ficou em aproximadamente 427 kB no chunk inicial, 132 kB gzip, além dos chunks de Markdown (~117 kB), aula e galeria; não houve aviso de chunk acima de 500 kB. Sem fontes/serviços externos ou novas dependências.

## 4. Inspeção, testes e resultados

Estado inicial limpo; regras, README/ROADMAP/STATE, arquitetura/ADRs e implementação/testes da etapa 06 inspecionados antes de editar. Branch própria criada, sem sobrescrever trabalho existente. Revisões do PR anterior acessíveis e vazias.

TDD: testes do motor falharam inicialmente pela ausência de implementação; depois passaram. Testes de integração falharam antes da ação scheduler.configure existir. Um teste adicional revelou reentrada incorreta quando suspender/retomar ocorria entre ticks: sincronização de elegibilidade corrigida, teste passou. Falhas de seletores React/Playwright foram corrigidas sem alterar oráculos.

Oráculos independentes para P1=(0,5,p3), P2=(1,3,p2), P3=(2,1,p1):

| Política | Conclusão P1 / P2 / P3 |
| --- | --- |
| FCFS | 5 / 8 / 9 |
| SJF não preemptivo | 5 / 9 / 6 |
| SRTF | 9 / 5 / 3 |
| RR quantum 2 | 9 / 8 / 5 |
| Prioridade não preemptiva | 5 / 9 / 6 |
| Prioridade preemptiva | 9 / 5 / 3 |

As coincidências de resultado em SJF/prioridade e SRTF/prioridade preemptiva são específicas dessa carga/prioridades, não equivalência geral.

- `npm run check`: **aprovado**, com ESLint, Prettier, typecheck da aplicação e domínio/stores sem DOM, **75 testes em 14 arquivos**, validação de oito aulas/13 módulos e build. Catálogo tem 35 termos de glossário; links internos/pré-requisitos válidos.
- `npm run test:e2e`: **51 aprovados** em Chromium/Firefox/WebKit, incluindo todas as regressões das etapas anteriores. Antes da suíte completa, os quatro casos novos também passaram isoladamente em Chromium.
- Unitários: sequências completas dos seis algoritmos; idle, empates, preempção, quantum inválido, chegada/conclusão no limite de quantum, vazios/duplicados/extras, conservação de bursts, espera igual à fila observada, métricas e razões sem denominador, IDs/eventos determinísticos, replay, comparação imutável/falha atômica, cursor/reset/troca de cenário.
- Carga extrema real de 100 tarefas com burst 10.000: trace limitado a 10.000 ticks, uma concluída/99 pendentes, CPU útil conservada e métricas incompletas ausentes. Não se afirma benchmark em aparelhos modestos.
- Integração: Round Robin com preempção e uma thread/tick; blocked/suspended preservados; budget adicional após CPU legada; conclusão/wait/coleta; não admissão automática de novo; burst/PID inválido sem commit; fila após suspensão/retomada entre ticks; import/export/replay v2/v3 e reset; playground independente.
- UI/navegador: tabela editável, seis oráculos nas métricas, quantum condicional, comparação sem alterar carga, passo/voltar/reset, cenários/idle/vazio/limite, experimento da aula, integração com espera e suspensão e retomada da rota. Regressões de foco de diálogo/retomada de aula continuam passando após divisão por rota.
- Axe **zero violações nos estados cobertos**, teclado, pares semânticos de contraste dos temas, reduced motion e telas **360/768/1440 px**, sem overflow horizontal geral. Tabelas e Gantt têm scroll próprio; comparação empilha em telas menores. Capturas reais inspecionadas contra a referência de marca; escala ajustada para caber a carga inicial inteira em cada painel desktop, checkbox com primary da marca, sem redesenhar logo ou inventar fontes.
- Instalação limpa via `git archive` de `8714e32` em `/tmp/kernellab-scheduling-clean-4tpngzgv`, `npm ci --prefer-offline --no-audit --no-fund` e `npm run check`: **aprovada**, incluindo os mesmos 75 testes, conteúdo e build, sem reutilizar node_modules/dist locais. A instalação exibiu aviso de depreciação da versão ESLint já existente no lockfile; atualização de ferramentas fica como manutenção separada.
- `git diff --check` e alvos Markdown locais: aprovados no encerramento. Sem testes remotos presumidos.

Fontes consultadas: OSTEP Scheduling: Introduction, man-pages sched(7) e documentação oficial do scheduler CFS, com URLs/seções/data na aula e guia. Textos, exemplos e convenções próprios. As fontes contextualizam diferenças; não há implementação de CFS/EEVDF/SCHED_RR real.

Ambiente: Node 22 e bibliotecas Playwright em diretórios temporários; nenhum pacote de sistema novo. Execução escalada necessária devido à falha bwrap do sandbox. CI existente inclui os novos gates pelos mesmos scripts; CI remota não observada nesta entrega local. Sem publicação/merge/deploy desta etapa.

## 5. Critérios de aceite atendidos

Seis políticas determinísticas e validadas, Gantt/filas/métricas derivados do mesmo trace, convenções explícitas e verificadas, comparação da mesma carga sem mutação, cenários guiados/livre e troca sem resíduos. Integração preserva elegibilidade/threads/CPU única e usa ciclo de vida real do motor, isolada do playground. Aula associada completa e executável; rótulos distinguem modelo de Linux. Sem valores arbitrários de gráfico, controles inertes ou comandos no host. Gates locais executados e documentação/roadmap atualizados.

## 6. Limitações e pendências

Custo de contexto permanece zero; I/O no playground, multicore, envelhecimento, MLQ/MLFQ e algoritmos Linux reais não implementados. SJF/SRTF conhecem demanda declarada. Não há garantia de justiça. Orçamento integrado é CPU adicional finita do processo inteiro, não quota real ou burst de thread; reconfigurar reinicia a observação/orçamentos explicitamente. Término/wait mantém as simplificações da etapa 06.

Workloads/sessões do scheduler ficam em memória até recarregar. Progresso da aula mantém respostas/anotações locais separadamente; não certifica compreensão. Não foi criado formato de export próprio para o playground; v3 trata o computador configurado. Trace completo do playground é limitado a 10.000 ticks; DOM tem janela para leitura. Não há reprodução temporizada, somente passos e conclusão direta do trace calculado.

Execução/projeção são síncronas; medir antes de ampliar limites ou oferecer reprodução contínua. Chunks adicionais exigem que todos os arquivos de dist sejam hospedados juntos; não há offline no primeiro acesso. Ativos finais/fontes da marca, licença da autora, revisão pedagógica com estudantes, auditoria manual completa de leitor de tela e CI/deploy remotos continuam pendentes. Nenhuma dependência adicionada, sem alegação de novo audit remoto.

## 7. Riscos identificados

Confundir métricas finais/parciais ou aplicar espera sem I/O ao modo integrado: mitigado por —, status limited, intervalos/unidades e rótulos. Confundir orçamento com quota/isolamento ou Linux real: limites e semântica explícitos. Reentrada/quantum simultâneo pode divergir se novas ações ignorarem a sincronização: teste de regressão e journal versionado. Mudanças futuras de política/ordem exigem nova versão/migração. SJF/SRTF/prioridade podem favorecer certos trabalhos; comparar objetivo, não proclamar vencedor universal. Crescimento de trace/conteúdo requer medir desempenho e revisão pedagógica, além dos testes estruturais.

## 8. Commits realizados

- `c342092` — feat: add deterministic CPU scheduling engine and trace metrics.
- `2a08d9c` — feat: integrate finite scheduling budgets with process lifecycle and v3 replay.
- `8714e32` — feat: add CPU scheduling playground comparisons and complete lesson.
- Commit documental: `docs: document scheduling conventions validation and visual evidence` (hash no git log e relatório final).

## 9. Próxima etapa recomendada

08-M: Memory Manager com demanda/alocação/residência distintas e alocação/liberação compostas atomicamente com criação/término; completar suas aulas com experimentos antes de encerrar. Antes de MLQ/MLFQ, definir filas, regras de movimento, envelhecimento e quantum em ADR e novos oráculos. Validar a investigação/explicações de métricas com iniciantes.


## Manutenção da PR #8 — 2026-12-29

**Resumo e diagnóstico:** PR #8 aberta, mergeável e sem comentários; PR #7 anterior também sem comentários/revisões na consulta. Árvore local inicialmente limpa na branch da etapa `feat/07-cpu-scheduling`, HEAD `81a6366`, igual ao remoto. A execução remota `52427233884` passou instalação, check e instalação dos browsers; falhou no E2E de identidade em Chromium com `page-has-heading-one` (50/51 aprovados, falha repetida no retry). Não havia conflito de Git a resolver.

**Arquivos e decisão:** `frontend/e2e/identity.spec.ts` agora aguarda o h1 específico de cada rota após conferir o foco de main, antes das medições responsivas, Axe e capturas. O foco do shell não garante conclusão de imports dinâmicos. Sem espera fixa, aumento de retries, exclusão de regras Axe ou alteração no produto. ROADMAP.md registra esta manutenção, sem iniciar a etapa 08.

**Evidência controlada:** interceptação do chunk `Gallery-*.js` em Chromium manteve o fallback visível; main já estava focado e o Axe retornou `page-has-heading-one`. Liberar o chunk e aguardar o título real resultou em zero violações. Experimento de diagnóstico executado em memória, sem arquivo adicional no produto.

**Validação:** `npm run check` com Node 22.24.0 aprovado: ESLint, Prettier, typecheck aplicação/domínio, 75 testes em 14 arquivos, oito aulas/13 módulos e build estático. E2E direcionado de identidade aprovado inicialmente em Chromium/Firefox; WebKit não iniciou nessa tentativa porque seu wrapper substitui LD_LIBRARY_PATH. A suíte completa foi reexecutada com as quatro bibliotecas já existentes em `/tmp/kernellab-browser-libs` via LD_PRELOAD, sem instalar pacotes do sistema. `CI=1 npm run test:e2e`: **51/51 aprovados** em Chromium, Firefox e WebKit (4,1 min), sem retry reportado. `git diff --check` aprovado.

**Critérios, riscos e limites:** a auditoria passa a verificar a página carregada e o título exato impede aceitar a rota anterior ou o fallback como pronta. Todos os gates de acessibilidade e responsividade permanecem. Títulos alterados no produto exigem atualizar a expectativa correspondente. A transição de carregamento não é certificada por esta auditoria de páginas completas. Sem mudanças em motores, contratos, conteúdo ou dependências; os limites pedagógicos, licença pendente e próxima etapa 08-M permanecem.

**Commit e próxima ação:** correção e registro em commit de manutenção nesta mesma branch da PR (hash consultável no git log). Publicação bloqueada pela revisão automática: AGENTS.md exige autorização explícita para publicar, e o pedido de correção não foi considerado autorização de envio. Push aguarda autorização da autora; nenhum envio, merge ou deploy realizado. Após autorização, enviar esta branch sem force push e conferir a nova CI.
