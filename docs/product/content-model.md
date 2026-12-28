# Contrato de conteúdo educacional

Toda unidade publicável, inclusive uma referência curta com aprofundamento vinculado, precisa cobrir os campos abaixo diretamente ou por links explícitos à unidade canônica. Não preencher campos com texto genérico apenas para satisfazer checklist.

| Campo | Conteúdo esperado |
| --- | --- |
| Identidade | ID estável, slug, título, idioma, revisão, nível, tema e objetivos observáveis |
| Pré-requisitos | Conhecimentos necessários, links e tempo estimado identificado como estimativa |
| Conceito | O que é, por que existe e qual problema resolve |
| Funcionamento | Estado, entradas, transições e saídas; separar modelo e comportamento Linux |
| Analogia | Comparação didática e ponto em que deixa de funcionar |
| Exemplo técnico | Exemplo original com entrada, resultado esperado e interpretação |
| Representação | Visualização acompanhada de descrição/lista/tabela acessível |
| Experimento | Hipótese, controles, dados iniciais, passos, observações e reset |
| Aplicação | Uso real e contexto operacional |
| Segurança | Risco, controle defensivo, evidência observável e limites |
| Erros comuns | Confusões conceituais e feedback para corrigir cada uma |
| Avaliação | Desafio, evidência exigida, critérios de sucesso e feedback por objetivo |
| Referências | Autor, título, edição/versão, capítulo/seção ou URL específica e data de revisão |
| Limites | Simplificações, fenômenos omitidos e versão/arquitetura Linux quando aplicável |

## Exemplo de especificação, ainda não implementado

Unidade `processes.scheduling`: objetivo de comparar espera e resposta em FCFS e RR. Analogia: atendimento por fila e revezamento; não representa custo real de troca de contexto. Experimento altera quantum e chegada mantendo durações fixas. Evidência: trace calculado e explicação da mudança de resposta. Segurança: discutir disponibilidade e disputa de recursos sem simular ataque ao hospedeiro. Limite: CPU única e custo de troca zero inicialmente; não chamar o modelo de escalonador real Linux.

## Publicação e revisão

Estados: rascunho → revisão técnica/pedagógica → revisão acessível → publicado. Registrar revisor e revisão do modelo. Atualização de motor que altera resultados requer revisar exemplos e rubricas. O validador implementado em `frontend/src/domain/learning/schema.ts` verifica estrutura, IDs, referências cruzadas e vínculo de experimentos no build; revisão humana verificará correção e clareza. O formato inicial será dados tipados e texto local, sem HTML arbitrário ou MDX executável de terceiros.

O catálogo e a sequência de autoria implementados estão descritos em [Learning](../architecture/learning-platform.md). Cada etapa de simulador deve completar suas aulas associadas; modelos conceituais têm rótulo e integração futura explícitos.
