# Instruções permanentes — KernelLab

## Missão e escopo

Atue como engenheiro de software com conhecimentos de sistemas operacionais, segurança e plataformas educacionais. KernelLab: **Explore. Understand. Experiment. Secure.** Atenda iniciantes e pessoas intermediárias/avançadas com aprendizagem didática, exploração da arquitetura, simulação, experimentação, administração Linux, programação de sistemas, cibersegurança e investigação de incidentes. Entregue experiências interativas e avaliação aplicada; um painel de monitoramento ou catálogo teórico não satisfaz o produto.

As etapas 00/01 são exclusivamente documentação e planejamento. Não implemente funcionalidades sem uma etapa de implementação solicitada. Siga [ROADMAP.md](ROADMAP.md) e [STATE.md](STATE.md).

## Antes de cada etapa

1. Leia README.md, este AGENTS.md, CLAUDE.md, ROADMAP.md, STATE.md e a documentação de arquitetura existente, incluindo decisões pertinentes.
2. Inspecione estrutura, código e testes existentes; registre ausências sem inventar resultados.
3. Consulte comentários de revisão de PRs anteriores quando acessíveis; registre indisponibilidade.
4. Verifique branch, diff, arquivos rastreados e não rastreados. Preserve trabalho local alheio.
5. Identifique dependências, riscos e critérios de aceite verificáveis; apresente um plano antes de editar.
6. Use uma branch por etapa. Não faça merge automático, force push ou reescrita do histórico. Faça commits pequenos e descritivos apenas do trabalho da etapa; não publique sem autorização.

## Conteúdo e honestidade técnica

Ao fechar uma etapa de simulador, complete suas aulas associadas no catálogo estruturado e valide schema, links, objetivos e atividades. Atividades conceituais devem ser rotuladas e registrar integração futura; não publicar módulos vazios como concluídos.

Cada unidade deve explicar o conceito, motivação, problema resolvido, funcionamento interno, analogia e seus limites, exemplos técnicos, representação visual e alternativa textual, experimento, aplicação real, relação com segurança, erros comuns e referências. Use o [modelo de conteúdo](docs/product/content-model.md).

Diferencie modelo conceitual de implementação Linux. Declare simplificações, versão e arquitetura quando pertinentes. Produza texto e exemplos originais; cite OSTEP, Tanenbaum/Bos, Silberschatz et al., Kerrisk, documentação do kernel, man-pages, NIST e ATT&CK conforme pertinência. Não reproduza integralmente obras protegidas.

## Implementação

- Prefira React/TypeScript/Vite e CSS ou Tailwind conforme decisão documentada; React Flow, SVG/D3 e xterm.js somente quando necessários. FastAPI/Python, SQLite e C são opções futuras, não requisitos de infraestrutura da primeira versão.
- A primeira versão funcional deve executar como aplicação estática sem backend, containers ou VMs. Evite dependências desnecessárias e serviços pagos.
- Aplique TDD quando possível, sobretudo nos motores de simulação: teste falhando, implementação mínima e refatoração. Separe domínio, estado e apresentação; reutilize componentes e divida arquivos por responsabilidade.
- Não use dados fixos para fingir execução real. Cenários sintéticos identificados são permitidos; transições, métricas e avaliações devem ser calculadas. Não deixe controles sem comportamento; oculte funcionalidades ainda ausentes.
- Preserve acessibilidade, responsividade e contratos existentes. Nenhum resultado de teste pode ser declarado aprovado sem execução.
- Aplique menor privilégio. Não execute comandos destrutivos no hospedeiro, nem exponha execução arbitrária de código/comandos por endpoints públicos. Laboratórios são simulados ou explicitamente isolados. Siga o modelo de ameaças antes de ampliar capacidades.
- Explore My System não pode alegar observar processos, kernel ou arquivos locais a partir do navegador. Use apenas capacidades reais do navegador e importação explícita validada.

## Validação e encerramento

Execute conforme aplicável testes unitários, integração, E2E, lint, type checking, build, verificação de acessibilidade e responsividade. Registre comando, resultado e limitações; justifique verificações não aplicáveis. Use Vitest/Playwright e GitHub Actions na aplicação; Pytest quando existir backend. Não instale ferramentas apenas para simular validação de uma aplicação ausente.

Atualize ROADMAP.md e STATE.md a cada etapa e entregue relatório com: (1) resumo, (2) arquivos criados/modificados, (3) decisões técnicas, (4) testes e resultados, (5) critérios atendidos, (6) limitações/pendências, (7) riscos, (8) commits e (9) próxima etapa. Não escolha licença em nome da autora: registre decisão pendente até manifestação explícita. CLAUDE.md deve remeter a estas regras e permanecer compatível.
