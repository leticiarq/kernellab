# Como contribuir

O projeto está em planejamento. Comece por [AGENTS.md](AGENTS.md), [estado](STATE.md), [roadmap](ROADMAP.md) e [arquitetura](docs/architecture/overview.md). Proponha escopo com requisito, etapa, exemplo de uso e critério verificável em issue ou PR. A licença está pendente; a autora deverá resolver os termos antes de incorporar contribuições externas ou distribuir uma versão.

## Fluxo

1. Inspecione o estado local e revisões anteriores; preserve trabalho existente.
2. Crie branch por etapa: `docs/01-project-planning`, `feat/02-foundation` ou `fix/<assunto>`, por exemplo.
3. Apresente plano, dependências e riscos; mantenha a mudança limitada ao escopo aprovado.
4. Teste o domínio antes da implementação quando viável. Acrescente casos de erro e limites; evite testes que apenas reproduzem detalhes internos.
5. Execute as verificações pertinentes da [estratégia](docs/testing/strategy.md); registre falhas e verificações não executadas.
6. Atualize conteúdo, referências, ROADMAP.md e STATE.md. Faça commits pequenos com descrição concreta em português ou inglês, mantendo consistência na etapa.
7. Abra PR com problema, comportamento resultante, requisitos atendidos, validação, riscos e limitações. Não faça merge automático nem force push.

Não há scripts de desenvolvimento nesta etapa. Os comandos oficiais serão documentados junto com o scaffold; não presuma que `npm test` já existe. Mudanças puramente documentais exigem revisão de links, consistência, diff e exemplos, não testes fictícios de produto.

## Conteúdo e interface

Utilize o [contrato educacional](docs/product/content-model.md), exemplos próprios e fontes verificáveis. Identifique dados sintéticos e limites dos modelos. Imagens e diagramas precisam de alternativa textual; controles devem funcionar por teclado. Dependências novas exigem justificativa, licença compatível, custo e alternativas. Não inclua segredos, dados pessoais reais ou evidências de incidentes sem anonimização.

## Segurança

Relate vulnerabilidades segundo [SECURITY.md](SECURITY.md). Discussões públicas devem evitar dados sensíveis e detalhes exploráveis. Laboratórios não podem comprometer o hospedeiro ou alvos externos.
