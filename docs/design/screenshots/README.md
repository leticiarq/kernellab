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
