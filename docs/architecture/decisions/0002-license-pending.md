# ADR 0002 — Licença a decidir pela autora

Data: 2026-12-28. Estado: **pendente**, sem licença adotada.

## Contexto e opções

A intenção open source exige definir permissões, obrigações e compatibilidade antes da distribuição. Esta comparação orienta a decisão da autora, não substitui análise jurídica específica.

| Opção para código | Características | Pergunta para a autora |
| --- | --- | --- |
| MIT | Permissiva, preserva aviso de copyright e licença; texto curto | Priorizar reutilização com poucas obrigações? |
| Apache-2.0 | Permissiva, com concessão expressa de patentes e obrigações de avisos/alterações | Há interesse em termos explícitos de patentes? |
| GPL-3.0 | Copyleft: distribuição de obras derivadas abrangidas traz obrigações de disponibilização do fonte e licença | Priorizar continuidade das liberdades nas versões distribuídas? |

Fontes primárias consultadas em 2026-12-28: [MIT/OSI](https://opensource.org/license/mit), [Apache 2.0/ASF](https://www.apache.org/licenses/LICENSE-2.0), [GPLv3/OSI](https://opensource.org/license/gpl-3.0). Resumos não esgotam condições nem determinam compatibilidade de uma combinação concreta.

## Pendências e consequências

A autora deverá escolher a licença de código, decidir se textos/ilustrações terão licença própria, identificar titulares e confirmar termos para contribuições. Não presumir que uma licença de conteúdo sirva para software ou autorize materiais de terceiros. Inventariar licenças de dependências e ativos antes de distribuir.

Não criar LICENSE, cabeçalhos SPDX definitivos ou alegação de licenciamento concluído nesta etapa. Repositório público sem licença escolhida não concede automaticamente as permissões pretendidas de reutilização. Após decisão explícita, registrar escolha e justificativa em nova revisão desta ADR, atualizar README/CONTRIBUTING e incluir os textos aplicáveis. A decisão é requisito para v1.0 e para incorporação de contribuições externas.
