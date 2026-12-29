# KernelLab

**Explore. Understand. Experiment. Secure.**

Plataforma educacional para aprender o funcionamento interno dos sistemas operacionais, especialmente Linux, e relacioná-lo à administração, programação de sistemas e cibersegurança defensiva. A experiência pretendida combina explicações próprias, visualizações, simuladores funcionais, laboratórios e desafios com avaliação por evidências.

## Estado real

A etapa 02 implementa a fundação estática em `frontend/`: relógio lógico, sessões integradas/independentes, timeline, reset, replay, exportação/importação e persistência local. A identidade visual, o catálogo de oito aulas estruturadas, a galeria de componentes e um console de ações simuladas também estão implementados. O Process Manager agora implementa processos/threads, espera, término e CPU com FIFO provisório e seis políticas configuráveis. O playground de escalonamento compara Gantt, filas e métricas da mesma carga. Memória e arquivos completos e backend ainda não existem. Os demais módulos e algoritmos completos seguem no roadmap.

A aplicação é estática: React, TypeScript, Vite e CSS, sem backend, containers, VMs, contas ou serviços pagos. React Flow, D3 e xterm.js só serão incorporados quando uma necessidade verificável justificar o custo. Python/FastAPI, SQLite e execução isolada de C pertencem a fases futuras.

## Documentação

- [Orientações permanentes](AGENTS.md) e [compatibilidade com Claude](CLAUDE.md).
- [Visão, público e pilares](docs/product/vision.md).
- [Requisitos e módulos](docs/product/requirements.md).
- [Personas, jornadas e navegação](docs/product/user-journeys.md).
- [Modelo de conteúdo](docs/product/content-model.md).
- [Arquitetura e simuladores](docs/architecture/overview.md) e [decisões](docs/architecture/decisions/README.md).
- [Modelo de ameaças e limites dos laboratórios](docs/security/threat-model.md).
- [Estratégia de testes e acessibilidade](docs/testing/strategy.md).
- [Versões e critérios de aceite](ROADMAP.md), [estado e relatório](STATE.md).
- [Contribuição](CONTRIBUTING.md) e [segurança](SECURITY.md).

## Licença

A intenção é publicar como open source, mas a licença **ainda não foi escolhida pela autora**. Nenhum arquivo LICENSE é adotado nesta etapa. Consulte a [avaliação e decisão pendente](docs/architecture/decisions/0002-license-pending.md) antes de redistribuir ou incorporar contribuições.

## Referências educacionais

Usaremos explicações e exemplos originais, com indicação da edição, capítulo/seção e versão técnica pertinente; não copiaremos integralmente livros, exercícios ou diagramas protegidos.

- [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/), Remzi e Andrea Arpaci-Dusseau.
- Modern Operating Systems, Andrew S. Tanenbaum e Herbert Bos; Operating System Concepts, Silberschatz, Galvin e Gagne: registrar edição e capítulo em cada conteúdo que os utilize.
- [The Linux Programming Interface](https://man7.org/tlpi/), Michael Kerrisk.
- [Documentação oficial do kernel Linux](https://docs.kernel.org/) e [Linux manual pages](https://man7.org/linux/man-pages/).
- [Publicações NIST](https://csrc.nist.gov/publications), para segurança e investigação.
- [MITRE ATT&CK](https://attack.mitre.org/), exclusivamente para contextualizar evidências, detecção e mitigação defensivas.

Os links são pontos de partida bibliográficos; cada unidade deverá registrar fontes específicas e data de revisão. Um simulador didático não representa automaticamente a implementação de uma versão real do Linux.

## Executar a fundação

Pré-requisitos: Node.js 22.12 ou superior e npm (CI usa Node 22). Após clonar o repositório e entrar na raiz:

```sh
cd frontend
npm ci
npm run dev
```

Abra o endereço local informado pelo Vite. Para verificar a entrega:

```sh
npm run check
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

`check` executa ESLint, Prettier, TypeScript (incluindo domínio sem DOM), Vitest/Testing Library e build. `npm run format` aplica formatação; `npm test` executa testes unitários/integração. A instalação dos browsers é necessária apenas para E2E; em Linux pode exigir permissão administrativa para dependências do sistema.

```sh
npm run build
npm run preview
```

`dist/` contém somente arquivos estáticos. Hospedagem alvo: GitHub Pages em `/kernellab/`, sem workflow de deploy nesta etapa. Assets relativos (`base: './'`) e hash routes dispensam rewrites: `/kernellab/#/foundation`. O E2E serve o build com esse prefixo. Preview/dev são servidores locais de arquivos, não backend da aplicação; não há containers nem API necessária em produção. Abrir `index.html` via `file://` não é o modo suportado.

A demonstração permite criar sessões, inspecionar configuração, avançar ticks, comparar duas vistas da mesma sessão e uma independente, reiniciar e reproduzir. Em “Exportação e persistência local”, o JSON pode ser exportado para o campo e importado por confirmação explícita; salvar/restaurar usa apenas `localStorage`. Storage bloqueado ou cheio produz erro e mantém a sessão em memória. Dados salvos não restauram automaticamente ao recarregar.

Veja [o contrato e guia de extensão](docs/architecture/foundation.md) antes de adicionar subsistemas.

## Identidade e galeria

A interface segue a [referência visual e regras da marca](docs/design/identity.md), com temas claro/escuro, navegação responsiva e galeria em `/#/design-system`. A aula introdutória está em `/#/learning/clock`; exploração em `/#/explorer`. Logo/favicons oficiais isolados e arquivos licenciados das fontes ainda são necessários: o wordmark é temporário e as fontes têm fallback local, sem serviços externos.

## OS Architecture Explorer

Abra `/#/explorer` para acompanhar oito operações entre aplicação e hardware em traces educacionais declarativos. Selecione componentes sem executar, abra suas aulas, compare arquiteturas e boot, altere condição/cache/quantidade e use reproduzir/pausar/passo/voltar/reset/velocidade. Arquivo ausente e acesso negado interrompem o caminho no ponto previsto pelo modelo. Os controles não executam syscalls nem acessam o host.

A demonstração anterior de sessões permanece em `/#/foundation`. [Contrato, limites, fontes e extensão futura](docs/architecture/os-explorer.md). Testes continuam nos comandos `npm run check` e `npm run test:e2e` em frontend.

## Aulas estruturadas

`/#/learning` oferece oito aulas completas (fundamentos, arquitetura, kernel/syscalls, boot, processos, memória, investigação de lentidão e escalonamento de CPU), busca PT-BR/inglês, pré-requisitos, anterior/próxima, índice e glossário em `/#/glossary`. Os outros módulos continuam planejados. Comparações conceituais são identificadas; processos, investigação e escalonamento incluem experimentos funcionais isolados de seus motores; o progresso registra prática e anotações locais, sem certificar compreensão.

Conteúdo em JSON independe da UI. `npm run content:check` valida schema, referências internas e pré-requisitos; `npm run build` já executa esse gate. Markdown é renderizado sem HTML bruto ou imagens embutidas. Veja [contrato, autoria, dependências e limites](docs/architecture/learning-platform.md). A rota antiga de relógio e as fichas do Explorer continuam acessíveis.

## Process Manager

Abra `/#/processes`: crie processos/threads, inicie, bloqueie por evento, desperte, suspenda/retome, encerre e espere/colete filhos. Árvore, tabela filtrável, propriedades, filas, CPU e eventos vêm do mesmo motor. Carregue pai aguarda filho, órfão, zumbi ou CPU-bound; controle ticks e reset. O modo integrado compartilha a sessão com `/#/computer`; o livre é independente.

CPU única e uma thread por tick. Sem configuração, FIFO provisório não preemptivo; a seção Política de CPU habilita FCFS/SJF/SRTF/RR/prioridade com orçamento adicional explícito por processo. Demanda de memória é parâmetro, prioridade só afeta as políticas de prioridade; descritores ainda estão ausentes. Zumbi não executa; órfão vivo é adotado pelo init virtual. Nenhum processo do host é acessado. Sessões de processos ficam em memória até recarregar; export/import explícitos usam `kernellab.computer` v2 (legado) ou v3 (scheduler configurado) por replay atômico, sem alterar a persistência v1 do laboratório de relógio.

As aulas `/#/learning/programas-e-processos` e `/#/learning/investigar-lentidao` permitem testar disputa por CPU e distinguir visibilidade, elegibilidade e disponibilidade. [Contrato, limites e integração futura](docs/architecture/process-manager.md) · [ADR 0007](docs/architecture/decisions/0007-process-manager.md).

## Escalonamento de CPU

Abra `/#/scheduling`, configure de 1 a 100 tarefas (ID, chegada, burst, prioridade) e compare seis políticas na mesma carga: FCFS, SJF não preemptivo, SRTF, Round Robin e prioridade com/sem preempção. Quantum aparece somente para RR. Calcular valida e inicia a reprodução; passo, voltar, reiniciar e ir ao fim projetam Gantt, filas e métricas do mesmo trace. Cenários mostram ociosidade, empate e chegada no limite do quantum; carga livre também está disponível.

Tempos inteiros, custo de contexto zero, menor prioridade numérica mais urgente e desempate por chegada/ID ASCII. Em RR, chegada no limite precede reinserção. Até 10.000 ticks, com estado interrompido e métricas finais ausentes quando não há conclusão. O modo integrado preserva bloqueados/suspensos e não usa a fórmula de espera sem I/O. As políticas são educacionais, sem equivalência com scheduler Linux real; MLQ/MLFQ permanecem planejados.

[Aula e experimento](frontend/src/content/learning/lessons/escalonamento-de-cpu.json) · [Contrato, fórmulas e convenções](docs/architecture/cpu-scheduling.md) · [ADR 0008](docs/architecture/decisions/0008-cpu-scheduling.md). Comandos de desenvolvimento/validação continuam os mesmos; não há novas dependências.
