# ADR 0007 — Process Manager e composição do computador virtual

Estado: implementada localmente na etapa 06-P. Data: 2026-12-28.

## Contexto

A fundação v1 só representa relógio e reconstrução de ticks. Processos acrescentam ações sem avanço de tempo, esperas e relações entre registros. A retenção de eventos não pode apagar as informações necessárias para replay. A UI de processos e a vista de computador integrado devem observar a mesma sessão, mantendo exercícios independentes.

## Decisão

Preservar `SessionStore`/`kernellab.session` v1 e o laboratório de relógio. Acrescentar composição pura `domain/processes/computer.ts`, `ComputerStore`/`ComputerScope` e schema `kernellab.computer` v2, com configuração e journal completo limitado de ações validadas. Importação reconstrói estado inicial + journal e só publica o resultado completo. Não aceita snapshots serializados como verdade, migra v1 silenciosamente ou carrega código/políticas de arquivos.

A composição propõe o próximo relógio e o próximo ProcessState; falha de qualquer parte não publica nenhum deles. Eventos globais têm sequência monotônica e ID determinístico `sessao:process:sequencia`; relógio e CPU produzem eventos na mesma transação. Eventos recentes têm janela; o journal não depende dessa retenção. Snapshots são congelados recursivamente e assinaturas notificadas somente após commit. UI usa `useSyncExternalStore`, sem segunda cópia das regras de negócio.

`processManager` implementa `Subsystem<ProcessState,ComputerAction>`, com initialize/validate/step. `processStep` é o redutor tipado que também devolve eventos para a composição. As fronteiras store/composição/fachada validam ações desconhecidas como erro. O contexto lógico vem do relógio da composição, sem Date.now, DOM ou aleatoriedade no domínio.

CPU única, FIFO provisório não preemptivo **por processo**; mantém a thread executando ou escolhe a primeira pronta. Prioridade é metadado. `SchedulingPolicy.select` é extensão tipada interna, não plugin carregável. Uma política inelegível falha sem avançar o relógio. Etapa 07 deve acrescentar preempção e oráculos próprios; esta decisão não implementa FCFS de bursts finitos nem Round Robin.

Processos compartilham recursos com suas threads; as threads têm estado/CPU próprios. Suspensão sobrepõe estados pronto/bloqueado, com retorno de executando para pronto. Término encerra todas as threads. O modelo admite uma espera pendente por filho; quando termina, uma transação libera a thread e coleta seu status. Isso simplifica o momento de retorno de wait no Linux. Init virtual é protegido e não disputa CPU; adoção e coleta são regras administrativas explícitas, sem executar serviço real.

## Alternativas consideradas

- Alterar o formato v1 para aceitar processos: quebraria contratos e exports anteriores.
- Derivar replay da timeline truncada: perderia ações indispensáveis.
- Criar regras próprias nos componentes ou um store por painel integrado: produziria divergência de árvore, tabela e CPU.
- Implementar scheduler justo, memória e filesystem completos agora: ampliaria indevidamente as etapas 07/08 e posteriores.

## Consequências e limites

Dois formatos coexistem, identificados na UI e documentação. Alterar a política padrão ou semântica exige versionar replay/export ou migração explícita: o journal v2 assume o modelo FIFO atual. IDs não são globais nem evidência forense; reset começa uma execução nova e reinicia IDs. O computador vive em memória até recarregar; export/import são explícitos. Persistência v1 do relógio não passa a salvar processos automaticamente.

Limites: 100 registros simultâneos incluindo init/zumbis, 1000 nascimentos por execução incluindo init, 8 threads por processo, 20.000 ações e 10.000 ticks; eventos 1–1000 conforme config e JSON e orçamento do journal até 1 MiB UTF-8, verificado antes de cada commit para assegurar reimportação dos exports. Status coletados ficam limitados pelo número de nascimentos. UI usa 200 eventos. Nenhum contador mede o host.

Memória é demanda declarada, descritores são indisponíveis e proprietário não implica autorização. Memory Manager deve participar da mesma transação em criação/término, incluindo falha de alocação e rollback, antes de apresentar uso/alocação reais do modelo. [Contrato detalhado e extensão](../process-manager.md).
