# Identidade visual do KernelLab

## Referência e fidelidade

Referência consultada antes da criação dos componentes: [KernelLab.png](reference/KernelLab.png), fornecida em `/home/leticia/Downloads`, PNG RGB de 1366 × 10388 px. Cópia preservada sem alterações. Não foi encontrado KernelLab.webp; se existir outra revisão, a autora deve indicar seu caminho e confirmar qual prevalece.

Direção obrigatória: “Camadas e núcleo”, com núcleo central ameixa, molduras arredondadas e nós de conexão. Nunca substituir pelo mapa de memória ou ponte de chamada (alternativas do manual), estética neon, escudos, cadeados ou código decorativo. Diagramas de sessões são representações técnicas, não substitutos do símbolo.

| Asset | Situação nesta entrega | Ação pendente |
| --- | --- | --- |
| Símbolo/logo horizontal em SVG/PNG isolado | Ausente; não redesenhado nem recortado do manual | Fornecer arquivos oficiais para fundo claro e escuro |
| Favicon oficial simplificado | Ausente; nenhum favicon inventado aplicado | Fornecer asset oficial em tamanhos adequados |
| Fontes distribuíveis e suas licenças | Ausentes; nenhum arquivo de fonte incorporado | Fornecer arquivos/licenças ou confirmar uso apenas de fallback |
| Paleta e medidas originais | Nomes e valores visíveis no PNG transcritos; não são especificação vetorial | Confirmar arquivo/manual original e revisão |

O cabeçalho lateral usa **wordmark textual temporário** KernelLab em duas cores, sem alegar ser o logo final. Espaço de marca protegido por padding, sem ícone que compita com o símbolo. Ao receber os assets, aplicar símbolo ao lado do nome, com variantes próprias por fundo e a área de proteção prescrita. O PNG descreve respiro de metade da largura do núcleo e mínimo de 24 px para símbolo; confirmar na fonte original antes da aplicação definitiva. Não fabricar geometria, proporções ou kerning exatos a partir do raster.

## Paleta e tokens

O manual mostra: Aubergine `#2B2030`, Rosé `#E7B5BC`, Pétala `#F6DEDE`, Blush `#FBF1EF`, Sálvia `#8FC1B0`, Sálvia profunda `#3F7A69`, Rosé profundo `#A94B60`. Valores transcritos visualmente do PNG, sujeitos à confirmação da autora; não foram inferidos por precisão de pixels. O arquivo implementado é [tokens.css](../../frontend/src/app/tokens.css).

Alguns tons da marca não atendem contraste de texto pequeno em todas as superfícies. Os tokens funcionais abaixo são adaptações deliberadas, não novas cores oficiais da marca:

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| surface / surface-raised / surface-soft | Blush / branco / Pétala | Ameixa / `#35293B` / `#423345` | Fundo, painéis e contexto |
| text / muted | `#2B2030` / `#695C6A` | `#FBF1EF` / `#CBBFC9` | Leitura e metadados |
| primary / on-primary | `#963E54` / branco | Rosé / Ameixa | Ações e links |
| accent | `#346953` | Sálvia | Ênfase técnica e navegação ativa |
| success / warning / error | `#356B59` / `#805219` / `#A52E42` | `#A1D2BA` / `#E5C393` / `#F6AFBC` | Mensagens sempre com texto do estado |
| border / border-control | `#DFCBD0` / `#897480` | `#68556B` / `#A591A6` | Separadores discretos / controles |
| focus | `#70512B` | Rosé | Contorno de foco de 3 px com offset de 4 px |
| diagram-idle / diagram-active | Pétala / accent | `#423345` / accent | Áreas e conexões técnicas |
| diagram-core / diagram-text | Ameixa / Blush | Rosé / Ameixa | Nó central e rótulos |
| terminal / terminal-text / terminal-muted | Ameixa / Blush / `#D2BDCB` | Mesmos valores | Console legível nos dois temas |

`signal` e `rose` mantêm os acentos suaves do manual, usados onde há contraste ou finalidade não textual. A borda suave não é a única indicação de um input; os controles usam `border-control`. Estados são descritos por texto, forma, sublinhado ou rótulo além da cor.

## Escalas e tipografia

Espaços `space-1…8`: 4, 8, 12, 16, 24, 32, 48 e 64 px na raiz padrão de 16 px. Raios: 6, 14 e 20 px. Bordas de 1 px e sombra discreta de baixa opacidade; evitar brilho, gradientes e camadas ornamentais. Essas medidas são escolhas de interface aproximadas, não especificações oficiais extraídas do raster.

Fontes nomeadas explicitamente no PNG: **Cormorant Garamond** para títulos; **DM Sans** para interface; **JetBrains Mono** para código/console. Stacks locais declaradas, com fallback efetivo Georgia/Times, Arial/Helvetica e Consolas/monospace. Sem chamadas ao Google Fonts, downloads automáticos ou dependência de serviço externo. Não afirmar que as fontes originais estão empacotadas ou licenciadas pelo projeto. Texto base 16 px/1,65; leitura limitada a cerca de 72 caracteres; títulos fluidos de 36 a 61 px aproximadamente.

## Layout e padrões

- Shell: lateral compacta de 230 px no desktop; breadcrumb contextual e alternância de tema no header. Em até 800 px a navegação é recolhível, fecha após navegação ou Escape, devolvendo foco ao acionador no Escape.
- Início: três caminhos reais — aula introdutória, inspeção de sessões e experimento. Módulos completos futuros ficam em lista planejada recolhida. Retomada aparece apenas se houver clock atual ou sessão salva validada; não se fabricam contadores de progresso.
- Aula: índice, coluna de leitura, transição visual acessível e atividade vinculada. O conteúdo publicado é introdutório ao relógio lógico, não uma trilha Linux completa.
- Laboratório: objetivo, configuração inspecionável, diagrama, controles reais de tick/reset/replay e explicação/eventos. Não há reprodução automática nesta etapa.
- Virtual Computer: sessão identificada como simulada, vistas integradas, inspeção de relógio e console inferior. Terminal tem resize vertical nativo no desktop e scroll próprio; comandos fechados help/status/tick/reset apenas.
- Investigação: exemplo na galeria usa eventos reais da sessão de demonstração, tabela de evidências e campo de hipótese. Não inventa incidentes, pontuação ou validação automática da hipótese.

Tabelas e diagramas largos têm regiões próprias de scroll, com nomes acessíveis e foco por teclado. Não aplicar overflow escondido à página para mascarar problemas.

## Componentes e exemplos

Galeria real: `/#/design-system`. Não é controle de acesso; “uso interno” indica finalidade de desenvolvimento.

```tsx
<Button variant="primary" onClick={execute}>Avançar</Button>
<Alert kind="error">Informe um inteiro positivo.</Alert>
<Dialog trigger="Abrir detalhes" title="Configuração"><p>Conteúdo</p></Dialog>
<DataTable caption="Eventos" headings={['ID', 'Tick']} rows={rows} />
```

`components/ui.tsx` fornece Button, Alert, EmptyState, Tabs (setas/Home/End), Dialog nativo (Escape, fechamento e retorno de foco), Tooltip (foco/ponteiro, Escape e clique), DataTable (scroll próprio). Inputs nativos têm labels; mensagens não dependem só de cor. `Icon.tsx` usa traço linear e `aria-hidden` quando acompanhado por texto. Não usar emojis como ícones.

`Terminal` consome SessionStore; não replica regras nem usa shell/eval. `SessionDiagram` e Timeline leem snapshots do mesmo motor. Controles existentes de tick/reset/replay permanecem; não há contadores ou resultados fictícios. A retenção do estado ao trocar rotas é mantida pelo App, sem segundo estado de negócio. A chave de tema é `kernellab.theme`, com tratamento de storage indisponível.

## Verificação e limites

Testes E2E medem contraste dos pares semânticos (4,5:1 para texto e 3:1 para foco), axe, duas paletas, persistência de tema, diálogo/foco, tabs por teclado, menu móvel, retomada de sessão e reduced motion. Viewports: 360/768/1440 px. Screenshots reais são inspecionadas contra a referência; [evidências selecionadas](screenshots/README.md).

Não declarar conformidade WCAG integral a partir de axe e contrastes numéricos. Leitor de tela, avaliação humana com usuários e logo/fontes finais permanecem pendentes. Novos componentes devem reutilizar tokens e repetir os testes; não introduzir cores avulsas ou alterar marca sem atualizar este registro.
