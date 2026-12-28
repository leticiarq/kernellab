# Estado do KernelLab

Atualização: 2026-12-28. Etapa: PROMPT 00/01, contextualização e planejamento. Branch: `docs/01-project-planning`. Base inspecionada: `main`, commit `b2bfced` (`Initial commit`). Não há aplicação implementada.

## 1. Resumo

Preparadas instruções permanentes e documentação inicial completa para uma plataforma educacional interativa estática. Planejados oito módulos, requisitos, personas, jornadas, modelo educacional, arquitetura, simuladores, testes, acessibilidade, ameaças e limites de laboratório. Nenhuma funcionalidade, dependência ou serviço foi implementado.

## 2. Arquivos

Modificado: README.md.

Criados: AGENTS.md, CLAUDE.md, ROADMAP.md, STATE.md, CONTRIBUTING.md, SECURITY.md; docs/product/{vision,requirements,user-journeys,content-model}.md; docs/architecture/overview.md; docs/architecture/decisions/{README,0001-static-simulation,0002-license-pending}.md; docs/security/threat-model.md; docs/testing/strategy.md. Total: 17 documentos, sendo 16 novos.

## 3. Decisões técnicas

Aplicação estática React/TypeScript/Vite com CSS inicialmente, sem infraestrutura obrigatória; hash routes para hosts simples. Motores puros determinísticos, estado e apresentação separados. Primeira fatia de processos FCFS/RR, seguida por progresso/desafios, memória/permissões e investigação. Persistência local com fallback e contratos versionados. Dependências visuais opcionais. Backend, SQLite e execução real de C exigem etapa e análise próprias.

Licença permanece pendente da autora; MIT, Apache-2.0 e GPLv3 comparadas com fontes primárias, sem arquivo LICENSE adotado.

## 4. Inspeção e validação

Inspeção inicial: somente README.md de 11 bytes, árvore limpa, branch main e um commit. Nenhum código, teste, arquitetura ou instrução permanente anterior encontrado. Consulta ao GitHub por PRs de leticiarq/kernellab retornou lista vazia; não havia comentários de revisão disponíveis nessa consulta.

Validação documental executada com Python: presença dos 17 arquivos, links Markdown locais, cercas de código balanceadas, três diagramas Mermaid e nomes dos oito módulos. Resultado: aprovado para os 17 documentos, sem links locais ausentes; três blocos Mermaid encontrados. `git diff --check` executado sem erros de whitespace. Revisão humana do texto realizada pelo agente quanto a escopo, limites e rastreabilidade. Diagramas revisados em código-fonte; renderização Mermaid não executada. Links externos não foram todos verificados; fontes das três licenças e WCAG consultadas pela web, usando OSI para GPLv3 após indisponibilidade do endereço GNU.

Testes unitários, integração, E2E, lint de aplicação, type checking, build, auditoria de acessibilidade e testes responsivos: **não executados / não aplicáveis nesta etapa**, pois não existem aplicação, configuração ou suítes. A estratégia futura não é evidência de aprovação.

O executor em sandbox falhou antes de iniciar comandos (`bwrap: loopback: Failed RTM_NEWADDR`). Leituras, escrita documental e operações Git foram realizadas por execução com escalonamento autorizado. Não houve alteração fora do escopo nem comandos destrutivos.

## 5. Critérios atendidos

Documentos solicitados preparados; instruções em AGENTS com CLAUDE compatível; visão, público, problemas, escopo, requisitos, personas, jornadas e casos de uso definidos. Oito módulos organizados. Arquitetura/navegação/fluxo educacional com Mermaid. Contrato de conteúdo, estratégia de simulação/TDD, testes/acessibilidade, modelo de ameaças e limites explícitos. Versões incrementais com gates verificáveis. Licença registrada como pendente. ROADMAP e STATE atualizados. Sem funcionalidades implementadas.

## 6. Limitações e pendências

Personas e critérios de desempenho ainda são hipóteses a validar. Documentação não comprova implementação de controles. Escolher licença com a autora, verificar canal privado de segurança, escolher hospedagem e validar cabeçalhos. Renderizar diagramas em ambiente com suporte Mermaid e revisar referências específicas ao produzir cada unidade. Nenhuma publicação ou push nesta etapa.

## 7. Riscos

Confundir simulação com Linux real; expansão excessiva do escopo; dependências desnecessárias; importações maliciosas; perda/adulteração do progresso local; barreiras em visualizações; contribuição/distribuição com licença indefinida. Mitigações e gates constam na arquitetura, roadmap e modelo de ameaças.

## 8. Commits

Etapa organizada em dois commits locais descritivos: `docs: define permanent KernelLab project instructions` e `docs: plan KernelLab product architecture and delivery`. Os hashes finais devem ser consultados em `git log` e no relatório de entrega, evitando autorreferência do hash neste arquivo. Sem merge ou push.

## 9. Próxima etapa recomendada

Etapa 02 / v0.1: fundação React/TypeScript/Vite, navegação acessível, contratos de conteúdo e motor, CI mínima. Requer solicitação de implementação; não foi iniciada nesta entrega.
