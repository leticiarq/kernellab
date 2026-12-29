# Evidências visuais — identidade KernelLab

Capturas reais do build estático feitas pelo Playwright/Chromium em 2026-12-28, sem editar imagens. Os arquivos incluem a página inteira; 1440/360 indicam largura do viewport, não altura total.

- [Início claro, 1440 px](home-light-1440.png).
- [Início claro, 360 px](home-light-360.png).
- [Fundação escura, 1440 px](foundation-dark-1440.png).
- [Fundação clara, 360 px](foundation-light-360.png).
- [Galeria escura, 1440 px](gallery-dark-1440.png).

Inspeção: comparadas com [KernelLab.png](../reference/KernelLab.png). Mantêm base blush/ameixa, títulos serifados, acentos rosé/sálvia, molduras suaves e console monoespaçado ameixa. Corrigidos overflow de tooltip, scroll ao focar rota, repetição do slogan e texto inicial pouco direto. No mobile o diagrama largo tem scroll próprio; a página não tem overflow horizontal.

Diferenças intencionais/pendentes: wordmark textual temporário em vez do símbolo oficial; Georgia/Arial/monospace quando as fontes originais não estão instaladas; tokens de texto ajustados para contraste; padrões futuros identificados como exemplos. Não são mocks nem alegação de fidelidade vetorial.

Para reproduzir: `cd frontend`, `npm ci`, `npx playwright install --with-deps chromium firefox webkit`, `npm run test:e2e`. As capturas geradas ficam em `frontend/test-results`, ignorado pelo Git. Somente esta seleção é versionada. A matriz também verifica 768 px, ambos os temas e três browsers.

## OS Architecture Explorer

Capturas reais da etapa 04-E, inspecionadas em 2026-12-28:

- [Explorador claro, 1440 px](explorer-light-1440.png).
- [Explorador escuro, 360 px](explorer-dark-360.png).

A matriz também gera 768 px e as combinações dos dois temas. Verificados diagrama selecionável, parâmetros, detalhes e ausência de overflow da página. A seleção usa texto e contorno; destaque da etapa usa texto e borda. Ajustados rótulos de parâmetros, acesso por teclado à timeline e herança de scroll no fluxo de boot. Traces são educacionais e não mostram execução Linux real.

## Learning

Capturas reais da etapa 05-L, em 2026-12-28, sem edição:

- [Trilha disponível e módulos planejados, 1440 px](learning-index-1440.png).
- [Aula clara em 360 px](learning-light-360.png).
- [Aula escura em 1440 px](learning-dark-1440.png).

Inspecionados índice, objetivos, leitura, diagramas, exercícios, comparação conceitual, referências e navegação. Preservados serifada editorial, blush/ameixa e acentos da marca. Placeholders receberam token de contraste e a navegação Learning fica indicada durante aulas/glossário. A matriz também cobre 768 px e ambos os temas; sem overflow horizontal da página nas telas testadas. Fontes e wordmark seguem os fallbacks documentados, sem alegação de assets finais.

## Process Manager

Capturas reais da etapa 06-P em 2026-12-28, sem edição:

- [Processos claros, 1440 px](processes-light-1440.png).
- [Processos escuros, 360 px](processes-dark-360.png).

Inspecionados cenário zumbi, árvore, propriedades, status de saída, tabela, regras de transição e eventos. Comparação com a referência preserva blush/ameixa, rosé/sálvia, serifada editorial e molduras suaves. Removidos controles repetidos para registros terminados; o painel explica coleta pelo pai. Init oferece somente a ação permitida de espera/coleta. Tabelas têm scroll próprio em telas estreitas; estados são identificados por texto, sem depender de cor. A matriz também cobre 768 px, ambos os temas e reduced motion. Capturas feitas após retornar ao topo evitam deslocamento artificial da sidebar fixa no full-page screenshot. Wordmark e fontes continuam nos fallbacks documentados.

## Escalonamento de CPU

Capturas reais da etapa 07-S em 2026-12-28, sem editar imagens:

- [Comparação clara em 1440 px](scheduling-light-1440.png).
- [Comparação escura em 360 px](scheduling-dark-360.png).

Inspecionados formulário editável, quantum condicional, controles, dois Gantts, escala [início,fim), fila e métricas. Paleta rosé/ameixa/sálvia, serifada editorial e fontes locais/fallbacks preservados. A escala foi ajustada para mostrar a carga inicial inteira em cada painel desktop; no mobile, tabelas e gráficos têm scroll próprio e comparação fica vertical. Utilização/throughput indicam intervalo real, não estatísticas decorativas; estados e IDs são textuais além das cores. O checkbox usa primary da marca. A matriz também verifica 768 px, ambos os temas, reduced motion e três navegadores. Nenhum símbolo ou fonte oficial ausente foi inventado.
