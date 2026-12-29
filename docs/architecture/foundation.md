# Fundação implementada — etapa 02

## Organização e invariantes

`frontend/src/app` contém entrada, hash router, shell e CSS; `components` contém recuperação de erros; `features` orquestra a demonstração; `domain` contém tipos, validação, transições, queries e contratos; `simulators` contém SessionStore/SessionScope; `visualizations` renderiza timeline; `content` declara módulos futuros; `services` contém adaptadores React/storage; `tests` contém unitários e integração. E2E fica em `frontend/e2e`.

O domínio e os stores não importam React, DOM, rede ou storage. Uma compilação separada com `lib: ES2022` e `types: []` verifica esse limite; lint proíbe fontes globais de tempo/aleatoriedade e APIs de navegador. Nenhuma aleatoriedade é usada. UI usa `useSyncExternalStore`, sem espelhar o estado de negócio em hooks. Hooks locais armazenam apenas mensagem e campo de importação. Não há timer automático; um timer futuro só poderá disparar `dispatch({type:'tick'})` e deverá ser cancelável.

Configuração: ID de 1–64 caracteres alfanuméricos/underscore/hífen, maxTicks inteiro 1–10.000 e eventLimit inteiro 1–1.000. A demonstração retém 100 eventos. Clock começa em zero. Tick válido produz evento `clock.advanced`, sequência igual ao tick, ID `${id}:${sequence}`. Eventos excedentes são descartados do início. Query `inspect` informa relógio, retidos e descartados. Não há métricas de CPU inventadas.

Snapshots são imutáveis em tipos e congelados recursivamente em runtime. Configurações são copiadas; referências de entrada não conseguem alterar o motor. `getSnapshot` preserva identidade entre mudanças, para compatibilidade com React. Falhas retornam união discriminada `{ok:false,error:{code,message}}`, sem publicar snapshot nem notificar assinantes. Construtor inválido lança erro de configuração; fábrica `initialize` permite validar sem exceção. Ações desconhecidas retornam `UNKNOWN_ACTION`, sem executar comandos ou produzir eventos fictícios.

## Sessões, replay e I/O

`SessionScope.integrated(config)` retorna a mesma instância por ID dentro daquele scope, rejeitando configuração divergente. `independent(config)` sempre cria instância isolada; scopes distintos não compartilham nada. As duas vistas integradas da demonstração usam explicitamente a mesma instância. IDs de evento identificam cenário+sequência, não são IDs globais de auditoria. Reset restaura clock zero e eventos vazios e reutiliza os IDs ao repetir o cenário.

`SessionStore` expõe getSnapshot, subscribe/unsubscribe, dispatch, reset, replay, export e import. Replay começa do estado inicial com configuração e lista de ações, não dos eventos retidos. Só publica quando todas as ações são válidas. Na versão 1, como tick é a única ação, o histórico inteiro é reconstruível por clock, mesmo após descarte de eventos. Adicionar ações exige revisar esse formato; não estender replay com históricos incompletos.

Exportação JSON: schema `kernellab.session`, version `1`, config, clock e events. Importação limita 1 MiB em UTF-8, valida schema/versão, configuração, limites e timeline canônica completa para a janela retida; cópias congeladas entram somente após validação. JSON malformado, versão desconhecida, sequência adulterada e tamanho excedido falham atomicamente. Campos extras de topo e eventos são rejeitados. Não há migração implícita de versões futuras.

Adaptador de persistência recebe uma porta mínima de storage, com chave `kernellab.session.<id>`. Aquisição de storage e leitura/escrita estão protegidas por tratamento de erro, inclusive quota/acesso negado. Não faz upload, autosave ou restauração automática; um erro não apaga dados válidos nem impede uso em memória. Relatórios do sistema e importação de arquivos não estão habilitados.

## Como adicionar um subsistema

1. Escreva especificação de estado, ações, invariantes, limites, fontes e diferenças em relação ao Linux. Escolha `SubsystemName` (processes, memory, files, permissions ou scheduling).
2. Implemente o contrato genérico `Subsystem<S,A>` em domínio puro: initialize, validate e step com contexto lógico. Primeiro escreva oráculos independentes e testes de erro/limites.
3. Para a composição implementada na etapa 06, veja [Process Manager](process-manager.md) e [ADR 0007](decisions/0007-process-manager.md). A fundação de relógio v1 permanece compatível. Acrescente as ações tipadas ao dispatcher central com validação runtime explícita. Processos implementa a fachada Subsystem; memória/arquivos/permissões continuam pontos de extensão. A etapa 07 compõe o seletor de seis políticas via adaptador de [escalonamento](cpu-scheduling.md), sem registro dinâmico. Não há registro dinâmico nem plugin executável importado.
4. Integre estado e eventos do subsistema numa transição atômica do kernel. Falha de qualquer parte deve preservar o snapshot inteiro. Revise queries, retenção e estratégia de replay.
5. Versione schema de exportação e teste importação/migração/rejeição. Não derive o estado de ações perdidas pela retenção; preserve configuração+log completo limitado ou checkpoints validados conforme nova ADR.
6. Conecte uma feature ao mesmo store via adaptador; não mantenha uma segunda implementação de regras na UI. Teste sessões integradas e independentes, passo a passo, replay e falha atômica.
7. Acrescente conteúdo conforme contrato educacional e verificação acessível, e atualize roadmap/STATE/ADRs. Sem suporte real, mantenha o módulo identificado como planejado.

## Limites educacionais

O relógio é como um metrônomo discreto, útil para ordenar transições reproduzíveis. Não representa latência, CPU física ou o escalonador do Linux. Experimento: prever se B e a independente mudam ao avançar A; observar eventos; reiniciar e justificar a diferença. Erro comum: assumir que duas vistas são duas sessões; outro é confundir a perda por retenção com perda de ticks. Isolamento aqui protege cenários contra alterações acidentais compartilhadas, não oferece sandbox de execução de código. Referências conceituais: [OSTEP](https://pages.cs.wisc.edu/~remzi/OSTEP/) e o [contrato de arquitetura](overview.md); não se trata de implementação de APIs do kernel.
