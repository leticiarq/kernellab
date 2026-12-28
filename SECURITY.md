# Política de segurança

## Escopo e suporte

KernelLab tem uma fundação estática executável de relógio lógico e sessões, ainda sem versão suportada em produção. O estado é simulado localmente e não acessa o kernel do hospedeiro. O [modelo de ameaças](docs/security/threat-model.md) define fronteiras e controles propostos; sua existência não comprova implementação desses controles.

## Comunicação responsável

Não publique segredos, dados pessoais ou instruções exploráveis em issues. Verifique na aba Security do repositório se há canal privado de relato habilitado. Caso exista, use-o com versão/commit afetado, comportamento observado, impacto e reprodução mínima não destrutiva. Caso não exista, solicite um canal privado à mantenedora por issue sem detalhes técnicos sensíveis. Não existe email de segurança ou prazo de resposta confirmado nesta etapa; habilitar e verificar o canal privado é pendência antes da primeira publicação funcional.

A mantenedora deverá confirmar recebimento, avaliar impacto, preparar correção e combinar divulgação. Não prometemos SLA ainda. Não teste em serviços ou máquinas de terceiros. Nunca envie credenciais como prova.

## Limites

Não há execução de shell real na aplicação estática, agentes privilegiados ou endpoints de execução. xterm.js, se adotado, será apenas uma interface para comandos simulados permitidos. Importações futuras serão locais, limitadas e validadas. C executável, backend e isolamento real exigem revisão específica antes de qualquer implementação.

Não inclua telemetria por padrão nem trate progresso local como certificação confiável. Revise dependências e permissões de CI antes de publicar. Para mudanças de capacidade, atualize este documento e o modelo de ameaças.
