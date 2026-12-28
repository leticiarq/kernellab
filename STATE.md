# Estado do KernelLab

Atualização: 2026-12-28. Etapa: 02 / v0.1 — fundação. Branch: `feat/02-project-foundation`. Base local: `af8bcd8`, com documentação da etapa 01. Implementação concluída e validada localmente; CI remota não executada nesta entrega.

## 1. Resumo

Frontend modular React/TypeScript/Vite estático, hash routes, 404, recuperação de erros, relógio lógico determinístico, eventos sequenciais, SessionStore/SessionScope, persistência opcional e demonstração vertical com vistas integradas e sessão independente. Processos, memória, arquivos, permissões e escalonamento têm contratos de extensão, não algoritmos implementados.

## 2. Arquivos criados e modificados

Criados: `.gitignore`, `.github/workflows/ci.yml`, scaffold/configurações/lockfile em `frontend/`; arquivos de código e testes em `frontend/src/{app,components,features,domain,simulators,visualizations,content,services,tests}`; E2E em `frontend/e2e`; `docs/architecture/foundation.md` e ADR 0003. O commit de implementação contém 30 arquivos novos.

Atualizados: README.md, CONTRIBUTING.md, SECURITY.md, ROADMAP.md, STATE.md, docs/architecture/overview.md, docs/architecture/decisions/README.md e docs/testing/strategy.md.

## 3. Decisões técnicas

Motores TypeScript independentes de React, DOM, rede e storage, verificados por compilação separada sem DOM e lint. Snapshots recursivamente congelados; React assina o store com useSyncExternalStore, sem segundo estado de negócio. Resultados discriminados; ação desconhecida é erro. Timer automático não foi adicionado.

SessionScope explicita identidade compartilhada; sessões independentes não usam singleton. Clock até 10.000, retenção configurável até 1.000 eventos (100 na UI); imports JSON schema `kernellab.session` v1 até 1 MiB UTF-8. Replay v1 valida ações e reconstrói a janela final de ticks uma vez; não é log genérico de subsistemas futuros. IDs estáveis por cenário/seq são reutilizados após reset.

GitHub Pages em `/kernellab/` é o alvo estático, com hash routes e assets relativos, sem deploy. Router pequeno para duas rotas e 404. Sem biblioteca de estado ou diagramas desnecessária. Ferramentas finais: React 19, Vite 8, Vitest 5, TypeScript 5; Node 22.12+ documentado. Lockfile versiona a instalação. Guia de extensão e consequências na ADR 0003.

## 4. Verificações executadas e resultados

Inspeção inicial: documentação existente, árvore limpa e nenhum código/teste prévio. Comentários e revisões do PR #2 consultados via GitHub CLI: listas vazias. Nenhuma atribuição de conector ou coautoria foi adicionada aos commits.

- TDD: testes do motor escritos antes da implementação; primeira execução falhou por import ausente. Depois de implementado, os testes passaram; regressões adicionais cobrem os limites.
- `npm run check` em frontend com Node 22 temporário: **aprovado**. Inclui ESLint, Prettier, typecheck da aplicação e domínio sem DOM, 13 testes Vitest/Testing Library em 3 arquivos e build Vite.
- Testes cobrem ticks determinísticos, IDs/ordem/retenção, configuração/estado inválidos, ações desconhecidas, limites, reset, subscribe/unsubscribe, escopos integrados e independentes, imutabilidade, replay, falha atômica, schema/versão, importação malformada e persistência com acesso negado/quota/dados corrompidos. Integração React comprova avanço compartilhado, reset e replay.
- `npm run test:e2e`: **3 aprovados**, Chromium, Firefox e WebKit. Testa build estático sob `/kernellab/`, navegação, reload direto no hash, isolamento, botão via Enter, 404 e recuperação. Verifica 360/768/1280 CSS px sem overflow da página e presença do controle principal. Axe na fundação: zero violações retornadas nos três browsers.
- Instalação limpa: `git archive HEAD frontend` extraído em `/tmp/kernellab-foundation-clean`, seguido de `npm ci` e `npm run check`: **aprovados**, incluindo os mesmos 13 testes e build. Não depende de arquivos locais não commitados.
- `npm audit`: **zero vulnerabilidades** na instalação final. Versões iniciais de ferramentas tinham alertas e foram substituídas antes da entrega; ESLint 9 emite aviso de versão fora de suporte, sem advisory reportado nesta auditoria.
- `git diff --check`, verificação de links Markdown locais e revisão dos documentos: executadas na conclusão; resultado registrado pelo relatório final/commit.

Ambiente: hospedeiro Node 20.20.2; Node 22 instalado somente em `/tmp/kernellab-tools` para as verificações. WebKit inicialmente não iniciou por falta de bibliotecas. Pacotes libevent, libavif, libgav1 e libyuv foram extraídos em `/tmp/kernellab-browser-libs`, sem instalar pacotes no hospedeiro. Como o launcher substitui LD_LIBRARY_PATH, a execução final usou LD_PRELOAD com as quatro bibliotecas temporárias; os três browsers passaram. No clone comum/CI, o comando documentado `npx playwright install --with-deps chromium firefox webkit` fornece as dependências usuais. O workflow tem permissões somente de leitura, Actions fixadas por SHA e Node 22.

O sandbox continuou falhando antes de executar comandos; operações foram realizadas por escalonamento autorizado. Nenhum comando destrutivo, alteração de configuração do host, push, merge ou deploy nesta etapa.

## 5. Critérios de aceite atendidos

Estrutura modular solicitada, domínio independente de UI/APIs, roteamento estático e 404, tratamento de erros, ferramentas e lockfile, contratos e validação, relógio/eventos, sessions/store/subscriptions, reset, export/import versionados e atômicos, cópias imutáveis, persistência com tratamento de falhas, pontos de extensão, fluxo vertical com isolamento demonstrável, limites explícitos, passo a passo e replay. Comandos documentados executam a partir de instalação limpa; gates locais e matriz E2E aprovados.

## 6. Limitações e pendências

Não há execução de algoritmos completos, terminal, API, containers, monitoramento real, tempo físico ou plugins. Progresso educacional e importação de relatórios do sistema são futuros. Reset recria IDs e exportação v1 permite reconstruir somente ticks. Storage é opcional e restaurado apenas sob ação explícita; não é certificação nem sincronização.

CI está configurada, mas ainda precisa rodar no GitHub após publicação da branch. Não foram realizados deploy real, revisão com leitor de tela, auditoria completa WCAG/zoom 400% ou benchmark dos futuros simuladores. Axe e teste de Enter não equivalem a certificação de acessibilidade. Licença segue pendente da autora; canal privado de segurança e cabeçalhos da hospedagem ainda precisam de verificação.

## 7. Riscos identificados

Ampliação de ações exige versionar schema/replay e conservar atomicidade entre subsistemas. Dados locais são editáveis/perdíveis e não confiáveis para certificação. O contrato Subsystem é ponto de extensão, ainda sem registro/execução dinâmica. Retenção limitada não deve ser interpretada como log de auditoria completo. Bibliotecas de desenvolvimento devem ser reavaliadas antes de publicação; considerar atualizar ESLint numa etapa de manutenção compatível. Menor privilégio e ausência de execução real permanecem requisitos.

## 8. Commits

`69b32f7` — feat: add static frontend and deterministic session kernel.

Segundo commit da etapa: `docs: document foundation contracts validation and next steps` (hash consultável em git log, sem autorreferência). Sem assinatura de assistente ou trailer de coautoria.

## 9. Próxima etapa recomendada

Etapa 03 / v0.2: primeira fatia educacional de estados de processo e FCFS/RR, com especificação de subsistemas, oráculos e TDD antes de ampliar motor, exportação e UI. Preservar a fundação estática e revisar o formato de replay antes de introduzir ações distintas de tick.
