# Escalonamento de CPU — contrato da etapa 07

`/#/scheduling` oferece playground independente; `/#/processes` pode configurar as mesmas decisões de política em sua sessão. [ADR 0008](decisions/0008-cpu-scheduling.md). Nenhum modo executa o scheduler do Linux ou observa processos do host.

## Entrada e limites

`simulate({tasks,policy,quantum?,maxTicks?})` retorna Result discriminado. Tarefas são `{id,arrivalTick,burstTicks,priority}`. Entre 1 e 100 tarefas; ID único ASCII de 1–32 caracteres (letras, números, `_`, `-`), chegada inteira 0–9999, burst inteiro 1–10.000 e prioridade inteira -20–19. `maxTicks` opcional 1–10.000, padrão 10.000. Entrada vazia, duplicação, campos extras, valores não finitos, algoritmo desconhecido e quantum inválido são erros antes da simulação. Não são aceitos I/O ou custo de contexto por parâmetros extras.

Quantum inteiro 1–10.000 é obrigatório somente para `rr`; outras políticas não o recebem. Prioridade menor significa mais urgente. IDs são comparados por ordem de unidades ASCII, independente de locale e da posição na tabela: `P10` precede `P2`. Custo de troca de contexto é zero; não é computado como burst ou utilização útil. Burst é conhecido/declarado, não estimado a partir do Linux.

## Seis políticas e ordem dos eventos

| Política | Seleção quando precisa escolher | Pode interromper tarefa elegível? |
| --- | --- | --- |
| FCFS | Primeira na fila de chegada | Não |
| SJF | Menor burst, depois chegada/ID | Não |
| SRTF | Menor restante, depois chegada/ID | Sim, reavalia em cada tick |
| Round Robin | Primeiro da fila, reinserção após quantum se não concluiu | Sim, no limite do quantum |
| Prioridade não preemptiva | Menor número, depois chegada/ID | Não |
| Prioridade preemptiva | Menor número, depois chegada/ID | Sim, reavalia em cada tick |

Filas FCFS/RR preservam quem já esperava; novas admissões simultâneas entram ordenadas por chegada/ID. Em SRTF/prioridade preemptiva a chave completa também desempata a seleção com a tarefa atual. Não há envelhecimento, mudança dinâmica de prioridade ou garantia contra espera prolongada. MLQ/MLFQ não estão implementados nem aparecem como algoritmos selecionáveis; exigem especificar filas, movimento entre elas, envelhecimento e quanta antes de código.

No limite t: (1) conclusão do intervalo anterior; (2) chegadas em t ordenadas; (3) se o atual esgotou quantum e não concluiu, reinserção após essas chegadas; (4) escolha/preempção; (5) uma execução em [t,t+1), ou ociosidade; (6) eventual conclusão em t+1. Finalização tem precedência sobre quantum: não há reinserção de tarefa concluída. Renovar quantum com a mesma tarefa sem concorrência não implica troca de processo.

Trace contém intervalos unitários, CPU ou null para idle, fila após a seleção (sem CPU), chegadas e explicação causal. Eventos têm sequência/ID estáveis no escopo daquela execução e tempo lógico; não são IDs globais de auditoria. Fatias Gantt agrupam intervalos adjacentes da mesma CPU/idle; o trace preserva limites de quantum mesmo quando renovado para a mesma tarefa.

## Métricas e projeção

`project(run,cursor)` calcula apenas o prefixo observado. `SchedulingStore` coordena carga, comparação, passo, voltar, reset da reprodução e ir ao fim, com snapshots congelados e notificação após commit. Simulação calcula o trace até conclusão/limite antes da reprodução; cursor é posição de observação, não um segundo estado de CPU. A comparação aceita somente política/quantum, usa cópias da mesma carga e falha atomicamente. Não altera a configuração original.

Turnaround = conclusão − chegada. Resposta = primeira execução − chegada. Espera = turnaround − burst **somente sem I/O/custos adicionais**, como neste playground. Resposta é conhecida após primeiro serviço; turnaround/espera só após conclusão. `null` aparece como —, sem inventar zeros ou valores finais para tarefas pendentes.

Intervalo de utilização/throughput é [0,cursor), incluindo idle inicial. Utilização = ticks com CPU útil / total de ticks observados; throughput = tarefas concluídas / total observado, em concluídos/tick. Em zero ticks, razão indisponível. Médias exibidas usam só concluídos e são rotuladas assim. Interromper em `maxTicks` mantém status limited se há trabalho restante, sem afirmar conclusão ou métricas finais de todos.

Se futuramente houver contexto, registrar custo separadamente de serviço útil e definir o denominador. Se houver I/O, medir tempo em fila pronta explicitamente: turnaround também inclui tempo bloqueado e não se pode usar turnaround−burst como sinônimo de espera pronta. O modo integrado já pode bloquear e por isso não recebe essas métricas finais sem I/O.

## Integração com Process Manager

Ação `scheduler.configure` contém `settings`, `defaultBurstTicks` e `bursts:[{pid,burstTicks}]`. Só PID vivo existente pode receber override, sem duplicação; init é protegido. Defaults/overrides são inteiros 1–10.000. Aplicar inicia nova época no relógio atual, preservando o ProcessState por identidade e a CPU acumulada. Orçamentos significam **CPU adicional** dessa época, não redefinição de todo serviço passado. Reconfigurar reinicia orçamentos e a janela integrada, sem reiniciar processos ou apagar eventos/journal anteriores.

Processos novos após configuração recebem o padrão ao sincronizar o próximo tick, mas não são admitidos automaticamente. Candidatos são apenas pronto/executando com restante positivo; o instante de primeira elegibilidade observado na época desempata com ID `P<PID>` ASCII. Reentrada após bloqueio/suspensão entra após quem já aguardava nas filas FCFS/RR. No modo integrado SJF considera o orçamento restante declarado ao escolher, pois episódios futuros de I/O não são conhecidos. Bloqueio/suspensão conserva orçamento. Remoção da fila é sincronizada em cada ação, mesmo se a retomada ocorrer antes de outro tick; a reentrada é admitida após quem já esperava. Perder a CPU por bloqueio/suspensão reinicia a rodada de quantum na próxima seleção. Thread bloqueada não recebe CPU; outra pronta pode manter o processo elegível.

O seletor `decide` é compartilhado com o playground. O redutor de processos faz a preempção: remove a thread anterior da CPU, devolve-a a pronto e concede uma unidade a no máximo uma thread do processo escolhido. Esgotar orçamento causa término simulado do processo inteiro, incluindo threads, usando as regras da etapa 06. Se houver wait pendente, liberação/coleta ocorre na mesma transação; filhos podem ser adotados conforme a regra existente. Nada remove o motivo de bloqueio para favorecer uma política.

O computador propõe relógio + processo + orçamento + eventos; falha não publica parte do estado. Histórico integrado retém até 200 ticks, em tempo absoluto da sessão; Gantt indica a janela real. Não há estatísticas de turnaround/espera sem I/O nesse modo. Propriedades mostram prioridade ativa só nas políticas de prioridade; sem configuração continua metadado do FIFO provisório.

## Replay e compatibilidade

Relógio `kernellab.session` v1 permanece. Computador sem scheduler configurado preserva `kernellab.computer` v2/FIFO provisório. Com `scheduler.configure` no journal, export é v3; importa por replay desde o estado inicial. v2 com ação nova, v3 sem configuração ou versões desconhecidas falham sem substituir a sessão. `reset` completo recria init e remove scheduler, retornando à execução v2. Configuração não é uma política executável carregada por arquivo.

Limites herdados de registros, threads, ticks, journal e orçamento UTF-8 permanecem. Como v2/v3 têm o mesmo comprimento de marcador de versão, a contagem incremental de bytes mantém o teto de 1 MiB. Replay v3 reproduz também ticks v2 anteriores à primeira configuração, sem reinterpretá-los. Mudanças futuras de semântica exigem versionar/migrar explicitamente.

## UI, aula e extensão

Carga editável e comparação têm apply explícito: editar limpa o trace; calcular valida e reinicia o cursor. Trocar cenário não reaproveita resultados anteriores. Voltar não inverte regras de execução; projeta um prefixo anterior determinístico. Gantt escala por duração real, tem rótulos/IDs, idle textual e tabela equivalente; 200 fatias/100 ticks recentes por painel evitam DOM sem limite. Voltar permite observar janelas anteriores; métricas usam o prefixo inteiro. Sem números de gráfico fabricados.

A aula `/#/learning/escalonamento-de-cpu` contém definições, seis regras, exemplo resolvido, previsão, motor manipulável independente, métricas, segurança/disponibilidade, investigação e feedback causal. As aulas anteriores mantêm suas experiências FIFO legadas para comparação e ligam o novo recurso. Leitor de aulas e galeria são carregados por rota para limitar o bundle inicial, sem serviço externo, com fallbacks acessíveis.

Para adicionar política: definir regra de elegibilidade, desempate, preempção, eventos simultâneos, limites e semântica de replay em ADR; escrever oráculos antes de estender union/validador/seletor; manter trace único e testar métricas/filas/bursts, bloqueios integrados, export e aula. Não mapear uma opção a resultados estáticos nem chamar esses modelos de Linux real.

Fontes consultadas em 2026-12-28: [OSTEP, Scheduling: Introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf), [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html) e [documentação do scheduler CFS](https://docs.kernel.org/scheduler/sched-design-CFS.html). São referências de conceitos e distinções; convenções e exemplos desta página são próprios do KernelLab. Nenhuma implementação CFS/EEVDF/POSIX SCHED_RR é reivindicada.
