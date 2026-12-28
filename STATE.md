# Estado do KernelLab

Atualização: 2026-12-28. Etapa: **06-P — Process Manager**. Branch: `feat/06-process-simulator`. Base: `48498b2`, contendo fundação, identidade, Explorer e Learning. As etapas 07-S e 08-M permanecem futuras; esta entrega não conclui automaticamente os itens antigos de algoritmos do roadmap.

## 1. Resumo da implementação

Motor funcional de processos/threads virtuais, com seis estados, PID/PPID/TID estáveis, árvore, proprietário, demanda de memória, prioridade e CPU lógica. Criar, iniciar, bloquear por evento, despertar, suspender, retomar, encerrar e esperar/coletar filho mudam o estado real do modelo. CPU única com FIFO provisório por processo; uma thread recebe CPU por tick.

Process Manager em `/#/processes` integra árvore clicável, tabela filtrável, CPU/filas, regras de transição, propriedades, timeline, criação e ações contextuais, tick/reset e export/import. Modo livre é independente; modo integrado compartilha o mesmo store com o inspetor e `/#/computer`. Quatro cenários executam listas reais de ações: pai aguarda filho, órfão, zumbi e CPU-bound.

A aula de processos foi completada para os mecanismos entregues; nova aula de investigação de lentidão demonstra disputa por CPU, visibilidade e disponibilidade. Ambas embutem instância isolada do mesmo motor, além de comparações conceituais rotuladas. Catálogo passa a sete aulas, mantendo os demais módulos planejados.

## 2. Arquivos criados e modificados

Criados:

- `frontend/src/domain/processes/{types,actions,state,queries,validation,scheduler,manager,lifecycle,computer,serialization}.ts`: contratos, regras, validação, composição, eventos e serialização.
- `frontend/src/simulators/ComputerStore.ts` e `frontend/src/content/processScenarios.ts`: sessões e cenários por replay.
- `frontend/src/features/processes/{ProcessManager,ProcessTree,ProcessTable,ProcessProperties,ProcessControls,ProcessCreate,ProcessTransitions,ComputerInspector,ProcessLearningLab}.tsx` e `frontend/src/app/processes.css`.
- `frontend/src/content/learning/lessons/investigar-lentidao.json`.
- `frontend/src/tests/processes.test.ts`, `processBoundaries.test.ts` e `ProcessUI.test.tsx` e `frontend/e2e/processes.spec.ts`.
- `docs/architecture/process-manager.md`, `docs/architecture/decisions/0007-process-manager.md` e duas capturas em `docs/design/screenshots/processes-{light-1440,dark-360}.png`.

Modificados: App, styles, Home, ConceptExperiment, catálogo/agregador e aula programas-e-processos; tipos/schema/testes de Learning e título do teste E2E de aulas; comentário do contrato Subsystem. Documentação: README, ROADMAP, STATE, índice de ADRs, overview/foundation/learning-platform, threat-model, strategy e índice das capturas. AGENTS/CLAUDE permanecem compatíveis e não precisaram ser alterados. Sem dependências novas, alteração de lockfile ou alteração do workflow CI existente. Os commits fornecem o inventário exato.

## 3. Decisões técnicas

[ADR 0007](docs/architecture/decisions/0007-process-manager.md) e [contrato detalhado](docs/architecture/process-manager.md):

- Preservado relógio/SessionStore/export `kernellab.session` v1. Composição nova combina Snapshot do relógio, ProcessState, eventos globais e journal limitado. `kernellab.computer` v2 exporta config+ações; import reconstrói tudo por replay e só publica o resultado completo. Sem migração implícita ou snapshots serializados confiados.
- Fachada `processManager` implementa Subsystem; domínio e stores sem React/DOM/host. Validação de ações desconhecidas/parâmetros e estados; candidato privado, invariantes e commit atômico. Snapshots profundamente congelados, referências anteriores preservadas, assinantes notificados só após sucesso. UI usa useSyncExternalStore; hooks guardam seleção/filtros/campos, sem duplicar regras.
- Init PID 1/PPID 0 é protegido, bloqueado e não escalonado. Pai deve estar vivo; árvore não aceita alteração arbitrária de PPID. IDs monotônicos sem reutilização na execução. Reset começa nova execução explícita e reinicia identificadores, relógio e históricos.
- Estado agregado considera threads próprias. Suspensão sobrepõe pronto/bloqueado; executando retoma pronto. Eventos durante suspensão liberam a espera sem retomar o processo. Término encerra todas as threads. Recursos do processo são compartilhados, sem inventar descritores ou alocações.
- Zumbi é registro terminado não coletado, sem CPU. Órfão é filho vivo adotado pelo init após término do pai. Filhos já terminados também são reatribuídos para manter PPID válido, sem serem chamados de órfãos vivos. Espera pendente completa/coleta atomicamente com término; pai suspenso continua suspenso. Uma espera pendente por filho; chamadas concorrentes pelo mesmo status são rejeitadas. Init só coleta filhos já terminados explicitamente.
- FIFO provisório não preemptivo por processo mantém a thread executando ou escolhe a primeira pronta. Prioridade é metadado; não há justiça garantida, bursts finitos, preempção ou scheduler completo. Memória é demanda declarada; etapa 08 deve compor alocação/release com criação/término atomicamente. Proprietário não implementa autorização.
- Limites: 100 registros incluindo init/zumbis, 1000 nascimentos incluindo init, 8 threads/processo, 20.000 ações, até 10.000 ticks e eventos 1–1000 conforme config (UI: 200). Journal tem orçamento de export de 1 MiB UTF-8 verificado antes do commit; export aceito é reimportável. Eventos têm sequência/IDs determinísticos e retenção independente do journal.
- Computador de processos fica em memória até recarregar, com export/import explícitos. Não alterada a persistência local v1 da fundação nem o progresso pessoal das aulas. Explorer continua trace educacional declarativo, sem integração fictícia a eventos do motor.

## 4. Inspeção e testes executados

Árvore inicial limpa; branch específica criada após ler regras, estado, roadmap, arquitetura/ADRs, código e testes. Reviews/comentários do PR #6 consultados via GitHub CLI, retornando listas vazias. Trabalho local pré-existente não foi sobrescrito.

TDD: sete testes iniciais escritos antes dos módulos e execução vermelha pela ausência da implementação; depois aprovados. Testes de fronteira encontraram estado agregado inconsistente que o validador aceitava; invariantes reforçadas e teste passou. Acrescentados atomicidade, limites, imutabilidade, replay, espera suspensa e concorrência pelo mesmo status.

- `npm run check` em frontend: **aprovado**, incluindo ESLint, Prettier, typecheck da aplicação e domínio/stores sem DOM, **51 testes em 11 arquivos**, content:check e build Vite.
- `content:check`, executado também pelo build: **sete aulas / 13 módulos válidos**, links internos, referências estruturadas e pré-requisitos verificados. Schema/testes rejeitam modelo funcional desconhecido e rótulo simulator sem adaptador suportado. HTML inseguro continua coberto pelas regressões.
- `npm run test:e2e`: **39 aprovados** em Chromium/Firefox/WebKit; regressões completas de relógio, identidade, Explorer e Learning mais os novos fluxos de processos.
- Após ajustes finais de controles/propriedades e explicação introdutória de FIFO/preempção, `npm run test:e2e -- processes.spec.ts`: **12 aprovados** nos três navegadores. O build foi regenerado para esta execução.
- Cobertura nova: PID/PPID, árvore acíclica, estados proibidos, threads compartilhadas com estados próprios, no máximo uma execução/tick, bloqueio/despertar correspondente, suspensão/retomada, espera/coleta, status único por filho, adoção viva/zumbi, eventos ordenados/retidos, reset, isolamento, snapshots imutáveis, notificações só no commit, replay idêntico, versão desconhecida, JSON inválido, falha tardia atômica, teto de registros/ticks e orçamento UTF-8 de export reimportável.
- E2E: criação com duas threads, árvore por teclado, árvore/tabela/propriedades sincronizadas, eventos errados/corretos, quatro cenários, filtros sem alterar CPU, suspensão permitindo progresso, inspeção da mesma sessão em outra rota, modo livre preservado, erro de import mantendo estado e experimento real da aula.
- Axe: **zero violações** nos estados cobertos; regressões verificam pares de contraste e foco dos temas. Telas 360/768/1440 px em claro/escuro e reduced motion, sem overflow horizontal geral. Tabelas e timeline têm scroll próprio. Capturas reais finais inspecionadas e comparadas à referência da marca; controles redundantes de terminados removidos, status de saída exposto e capturas feitas no topo para preservar a posição da sidebar.
- Instalação limpa via `git archive` do commit `6bafc21` em `/tmp/kernellab-process-clean-3f6w_vvr`, seguida de `npm ci --prefer-offline --no-fund --no-audit` e `npm run check`: **aprovada**, incluindo os mesmos 51 testes, validação de conteúdo e build. Não reutilizou node_modules/dist do projeto. A instalação exibiu o aviso de depreciação da versão ESLint já fixada no lockfile; atualizar ferramentas deve ser uma mudança própria.
- `git diff --check`: aprovado; links Markdown locais verificados no encerramento.

Fontes reais consultadas/reaproveitadas das consultas desta data: wait(2), _exit(2), pthreads(7), getpid(2), proc_pid_stat(5), além das referências de fork/exec e namespaces já presentes na aula. Links/seções/datas aparecem nas aulas e guia. Texto e exemplos originais; regras simplificadas não são apresentadas como trace Linux real.

Ambiente: Node 22 e bibliotecas dos browsers em diretórios temporários, sem instalar pacotes de sistema. Sandbox local falha antes dos comandos (`bwrap: Operation not permitted`), exigindo execução escalada autorizada para validar. CI existente executa os mesmos gates; execução remota não foi observada. Não houve push, PR, merge ou deploy nesta etapa.

## 5. Critérios de aceite atendidos

Ações produzem mudanças reais no motor; CPU, árvore, tabela, propriedades, filas e timeline concordam. Sessões livres isoladas e vistas integradas compartilham só o store explicitamente escolhido. Estados e transições são explícitos; pai/IDs/árvore e CPU única têm invariantes. Zumbi e órfão são explicados e demonstrados corretamente dentro das regras documentadas. Aulas associadas completas com experimento funcional, investigação aplicada e feedback causal. Código permanece estático, independente de backend/containers; ações simuladas não afetam o host. Gates locais executados, documentação de extensão/ADRs compatíveis e roadmap atualizado.

## 6. Limitações e pendências

Scheduler justo/preemptivo, bursts finitos e métricas de escalonamento ficam para 07-S. Memory Manager e alocação/liberação atômicas ficam para 08-M. Não há exec, sinais completos, descritores, filesystem ou autorização por proprietário. Init virtual não representa um serviço real nem adota regras completas de subreaper/namespaces. Coleta ao completar wait é uma simplificação explícita do momento de retorno Linux.

Processos não persistem automaticamente ao recarregar; use export antes. Journal v2 assume a semântica FIFO atual: mudar política exige versão/migração explícita. Reset reinicia IDs em nova execução; IDs não são globais nem trilha forense. UI tem ticks manuais, sem prometer reprodução automática. Experimento da aula reinicia ao sair; anotações pessoais persistem separadamente e não são avaliação semântica.

Build passa com aviso Vite de chunk JS acima de 500 kB (aproximadamente 512 kB minificado / 157 kB gzip); avaliar divisão por rotas antes de ampliar conteúdo. Replay é síncrono e limitado; considerar fatiamento/worker se limites crescerem. Sem alegação de medição de desempenho em aparelhos modestos.

Permanecem pendentes revisão pedagógica com estudantes, auditoria completa com leitor de tela, assets finais/fontes da marca, licença escolhida pela autora e CI/deploy remotos. Nenhuma dependência nova foi adicionada; não se afirma novo audit remoto nesta etapa.

## 7. Riscos identificados

Confundir FIFO didático com Linux real ou demanda com RAM usada: mitigado por rótulos, aula e limites explícitos. Tratar visibilidade como isolamento/autorização: atividade demonstra que filtro não altera motor, proprietário é metadado. Bloqueio e suspensão combinados podem gerar explicações erradas: retomada preserva causas e testes cobrem evento/término durante suspensão. Mudança futura de semântica pode invalidar replay/progresso: versionar e testar antes de substituir política. Crescimento de bundle/replay exige medir antes de ampliar limites. Testes estruturais não garantem qualidade pedagógica ou conformidade WCAG completa.

## 8. Commits realizados

- `9a3b110` — feat: add deterministic virtual process manager and computer sessions.
- `6bafc21` — feat: add process workspace and applied learning experiments.
- Commit documental: `docs: document process semantics validation and visual evidence` (hash no git log e relatório final).

## 9. Próxima etapa recomendada

07-S: especificar FCFS/Round Robin, preempção, escolha de threads, desempates, bursts e métricas com oráculos independentes; versionar replay e completar aulas de escalonamento antes de encerrar. Depois 08-M: alocação/liberação atômicas, distinguindo demanda de residência/uso. Validar as aulas e investigação com iniciantes antes de afirmar eficácia pedagógica.
