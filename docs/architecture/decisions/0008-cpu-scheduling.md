# ADR 0008 — Escalonamento determinístico e integração opt-in

Data: 2026-12-28. Estado: implementada na etapa 07-S; resultados em STATE.md.

## Contexto

É necessário comparar políticas na mesma carga, produzir métricas auditáveis e substituir a política provisória em sessões de processos sem apagar bloqueios ou reinterpretar exports antigos. O playground sem I/O e o Process Manager com threads/esperas possuem hipóteses diferentes.

## Decisão

`domain/scheduling` valida configuração e tarefas, usa um seletor puro compartilhado por seis políticas e gera trace por tick. FCFS, SJF não preemptivo, SRTF, Round Robin e prioridade com/sem preempção são modelos educacionais; não implementam scheduler Linux real. MLQ/MLFQ permanecem ausentes até ADR com filas, promoção/rebaixamento, envelhecimento e quanta.

Unidade inteira; CPU única; custo de contexto zero. Prioridade -20–19, menor número mais urgente. Desempate por chegada e ID ASCII em ordem textual. Conclusão anterior precede chegadas no limite, que precedem reinserção RR, decisão e execução [t,t+1). Tarefa concluída não é reinserida. Fila registrada após a escolha, excluindo CPU; tabela/Gantt/métricas projetam o mesmo prefixo do trace. Completudes e métricas parciais são explícitas. [Regras completas](../cpu-scheduling.md).

`SchedulingStore` é independente de ComputerStore: guarda resultados congelados e cursor de reprodução, sem segunda implementação de regras. `simulate` calcula até conclusão ou limite; comparação valida apenas outra política/quantum e copia a mesma carga. Alterar formulário limpa resultados anteriores; aplicar recalcula e zera cursor. A UI reproduz prefixes, não executa comandos. Custos, I/O, multicore ou envelhecimento não são aceitos como opções silenciosamente ignoradas.

Integração opt-in por `scheduler.configure`, com política, quantum se RR, burst adicional padrão e overrides por PID vivo. Configuração começa uma observação/orçamentos novos sem modificar estados ou CPU acumulada. Processos criados depois recebem padrão ao primeiro tick; novo exige iniciar. Um processo bloqueado/suspenso não participa da seleção. Uma thread elegível pode manter o processo elegível apesar de outra bloqueada. O orçamento pertence ao processo inteiro; esgotá-lo termina suas threads usando o ciclo de vida existente (adoção, zumbi, wait/coleta), atomicamente com CPU/relógio. Scheduler decide por processo; escolha de thread continua a da etapa 06.

Ações/configuração entram no journal e exports configurados usam `kernellab.computer` v3. Sem configuração, a execução/exportação v2 preserva FIFO provisório e suas regras; relógio v1 também permanece. Imports v2 com ação nova e v3 sem configuração são rejeitados, sem migração implícita. Replay reconstrói as políticas desde a primeira configuração. Reset completo remove configuração e recomeça como v2; não confundir com reiniciar a reprodução do playground. A mudança documenta a extensão da ADR 0007 sem substituir sua semântica legada.

O crescimento de conteúdo justificou carregar leitor de aulas e galeria por import dinâmico com Suspense, mantendo dependências comuns em chunks estáticos e sem novos pacotes. Rotas em hash e base relativa continuam compatíveis com hospedagem estática.

## Alternativas

Reaplicar fórmula sem I/O a processos bloqueados produziria espera enganosa; modo integrado exibe orçamento/CPU e estados, sem essas métricas finais. Reinterpretar journal v2 com nova política quebraria replay. Dois motores de seleção independentes divergiriam nos desempates. Copiar processos do playground para a sessão integrada confundiria identidades e isolamento, por isso a carga do playground permanece separada.

## Consequências

SJF/SRTF conhecem bursts declarados, uma hipótese didática forte. Prioridade/SJF podem prolongar espera; não há justiça garantida. Orçamento adicional é trabalho finito do modelo, não quota real do Linux. Custo de troca continua zero e não é inventado como serviço útil. Futuras regras exigem versão de replay e testes novos. Execução síncrona limitada a 100 tarefas/10.000 ticks; considerar worker/fatiamento somente com necessidade medida. Sem sandbox/terminal ou chamadas ao host.
