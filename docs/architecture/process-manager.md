# Process Manager — modelo funcional da etapa 06

Abra `/#/processes`. Modo livre usa uma instância independente; modo integrado compartilha a mesma instância com o inspetor e `/#/computer`. São sessões em memória da aplicação: trocar de rota preserva; recarregar perde; export/import permitem guardar uma cópia explícita. Nada observa ou altera processos do computador hospedeiro.

Desde a etapa 07, a seção Política de CPU habilita seis políticas e orçamentos adicionais sem reiniciar estados. As regras abaixo descrevem o modo legado v2 quando não configurado. Veja [scheduler integrado, replay v3 e limites](cpu-scheduling.md).

## Estado e identidades

PID 1/PPID 0 é init virtual, bloqueado/protegido, uma thread administrativa não escalonada. Demais PIDs e TIDs são monotônicos, sem reutilização durante a execução. Pai precisa existir e estar vivo; não há ação para alterar PPID arbitrariamente. Criação e adoção preservam árvore acíclica. Nome/proprietário são metadados, não comandos ou credenciais verificadas. CPU é número de ticks lógicos, não porcentagem ou tempo de parede; prioridade ainda não influencia a política. Demanda de memória em KiB é parâmetro; descritores ficam `null` até File Manager.

```mermaid
stateDiagram-v2
  [*] --> novo: criar
  novo --> pronto: iniciar
  novo --> terminado: encerrar
  pronto --> executando: tick / escolha FIFO
  executando --> bloqueado: última thread elegível aguarda
  pronto --> bloqueado: última thread elegível aguarda
  bloqueado --> pronto: evento ou término do filho
  executando --> pronto: bloqueia uma thread / outra pronta
  pronto --> suspenso: suspender
  executando --> suspenso: suspender
  bloqueado --> suspenso: suspender
  suspenso --> pronto: retomar / thread pronta
  suspenso --> bloqueado: retomar / todas aguardam
  pronto --> terminado: encerrar
  executando --> terminado: encerrar
  bloqueado --> terminado: encerrar
  suspenso --> terminado: encerrar
  terminado --> [*]: pai coleta status
```

Estado do processo é agregado: executando se uma thread executa, pronto se alguma está pronta, bloqueado se todas aguardam. Novo/terminado/suspenso afetam todas as threads. Uma thread pode bloquear por evento enquanto outra continua pronta. Suspenso guarda `resumeState` por thread; quem executava retoma pronto. Evento correto durante suspensão remove a espera, sem retomar automaticamente. Evento errado e transições proibidas retornam erro atômico. O modelo não equipara suspensão a swap nem seus seis rótulos aos estados completos do Linux.

## Espera, zumbi e adoção

`process.wait` é chamado por thread pronta/executando e só aceita filho do pai atual. Filho vivo bloqueia a thread chamadora; outra thread pode continuar. Uma espera pendente por filho é permitida; tentativas concorrentes para o mesmo filho são rejeitadas explicitamente.

Filho terminado sem espera pendente permanece registrado como **zumbi**, sem CPU ou retorno à execução. Esperar esse filho coleta status e remove o registro, mantendo código e CPU acumulada em `collected`. Não é remoção de evidências: os eventos permanecem na janela configurada e o journal permite replay.

Quando há espera pendente, término, liberação da thread e coleta são atômicos. Pai suspenso permanece suspenso com retorno pronto. Essa coleta imediata simplifica o Linux, no qual o retorno da chamada depende também de voltar a executar. Não há waitpid por grupos, WNOHANG, sinais ou dois coletores concorrentes.

Término do pai reatribui todos os filhos ao init para preservar PPID válido. **Órfão vivo** é somente o filho ainda vivo; zumbi adotado continua sendo status pendente, não órfão executando. O marcador `orphaned` registra a adoção e é mostrado como histórico enquanto vivo. Linux pode reatribuir a subreapers e tem regras de namespaces: não se afirma equivalência universal com PID 1 do host. Init virtual só coleta filhos já terminados, por ação explícita; não coleta automaticamente.

## Relógio, política, replay e limites

Ticks avançam relógio e concedem uma unidade de CPU a no máximo uma thread. FIFO não preemptivo escolhe processo executando ou primeiro pronto. Uma thread bloqueada deixa de disputar CPU; ao retomar/despertar, processo entra ao fim da fila se não estava pronto. A escolha de thread mantém executando ou primeira pronta; não garante justiça entre threads. Trabalho CPU-bound não termina por orçamento automático: a pessoa controla término/bloqueio/suspensão. O cenário não é um benchmark Linux.

`ComputerStore` oferece getSnapshot, subscribe/unsubscribe, dispatch, reset, replay, export/import. Snapshots profundos congelados; assinantes não recebem falhas. Reset é fronteira de nova execução: zera relógio, processos, journal e eventos, recria init e reinicia IDs. Sessão integrada compartilha instância por ID num scope, rejeitando configuração divergente; independente sempre cria outra instância, mesmo com ID igual. IDs identificam execução/replay, não são globais de auditoria.

Config valida ID de até 64 caracteres, ticks 1–10.000, eventos 1–1000. UI usa 200 eventos; descartados são contados. Até 100 registros simultâneos (incluindo init/zumbis), 1000 nascimentos incluindo init, 8 threads/processo, 20.000 ações. Memória declarada 0–1.048.576 KiB, prioridade -20–19, status 0–255, nome/proprietário até 40 caracteres, evento até 80. Coletar libera registro; não libera número de nascimento. Exports/imports até 1 MiB UTF-8; cada ação também verifica o orçamento em bytes do export, garantindo que uma sessão aceita possa ser reimportada. Ao atingir um limite, exporte antes de reiniciar.

**Formato:** `kernellab.computer`, versão 2, config + ações. Não mistura com `kernellab.session` v1 do relógio. Valida campos/versão/tamanho e reproduz desde init; erro tardio não substitui estado anterior. Não importa eventos ou processos adulterados. A retenção de eventos não limita replay, que usa journal completo. Configuração/política v2 são fixas; futura política requer nova versão/migração explícita. Não há persistência automática de processos nem storage remoto.

## Como ampliar

1. Especificar nova ação, estados e invariantes; escrever teste vermelho e oráculo de eventos/CPU.
2. Estender `types.ts` e `parseAction` com validação runtime. Fachada `processManager` implementa o contrato Subsystem; `processStep` produz também eventos usados pela composição. Nunca aceitar comandos arbitrários.
3. Implementar no domínio puro. Mutar só candidato privado; reconciliar filas e validar invariantes antes de publicar. Novas fontes de falha devem preservar o snapshot completo.
4. Compor subsistema em `stepComputer`; etapa 08 deve propor alocação e criação, liberação e término na mesma transação. Se uma falhar, nenhuma parte publica. Hoje demanda declarada não muda RAM/swap.
5. Etapa 07 deve revisar `SchedulingPolicy`, preempção e escolha de threads com testes próprios; não basta escolher outro PID enquanto uma thread ainda executa. Versionar a semântica do journal antes de importar exports antigos com uma política diferente.
6. UI lê o store por useSyncExternalStore; seleção/filtros/campos são estado de apresentação. Ações disponíveis consultam o mesmo redutor, sem regras duplicadas. Completar a aula associada e testar navegação, teclado, contraste, telas menores e integração entre vistas.

## Exercícios e fontes

Cenários são listas reais de ações em `content/processScenarios.ts`: pai espera filho, órfão, zumbi e disputa CPU-bound. Carregar cenário faz replay validado e substitui a sessão explicitamente. Tabela e árvore são projeções do mesmo snapshot. Timeline usa origem `virtual-computer`, distinta dos traces educacionais do Explorer, que continuam declarativos e não foram ligados artificialmente ao motor.

Aulas [programas e processos](../../frontend/src/content/learning/lessons/programas-e-processos.json) e [investigar lentidão](../../frontend/src/content/learning/lessons/investigar-lentidao.json) embutem instância independente do mesmo motor. As comparações de fork/exec e hipóteses continuam conceituais, rotuladas; exec não foi implementado. A investigação exige observar contadores, alterar elegibilidade e justificar causa; não consiste apenas num quiz. Não há avaliação semântica da anotação nem validação com estudantes nesta etapa.

Fontes consultadas em 2026-12-28: [wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html), [_exit(2)](https://man7.org/linux/man-pages/man2/_exit.2.html), [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html), [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html), [proc_pid_stat(5)](https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html). Servem para explicar diferenças em relação ao Linux; regras específicas do motor estão neste contrato, na ADR 0007 e nos testes.
