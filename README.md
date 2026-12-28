# KernelLab

**Explore. Understand. Experiment. Secure.**

Plataforma educacional em planejamento para aprender o funcionamento interno dos sistemas operacionais, especialmente Linux, e relacioná-lo à administração, programação de sistemas e cibersegurança defensiva. A experiência pretendida combina explicações próprias, visualizações, simuladores funcionais, laboratórios e desafios com avaliação por evidências.

## Estado real

Esta entrega contém somente planejamento e instruções permanentes. Não há aplicação, dependências, comandos de instalação, backend ou testes de produto implementados. As versões e tecnologias abaixo são propostas de implementação, não funcionalidades disponíveis.

A primeira aplicação será estática: React, TypeScript, Vite e CSS, sem backend, containers, VMs, contas ou serviços pagos. React Flow, D3 e xterm.js só serão incorporados quando uma necessidade verificável justificar o custo. Python/FastAPI, SQLite e execução isolada de C pertencem a fases futuras.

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
