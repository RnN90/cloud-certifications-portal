# Segurança

## Reportando uma vulnerabilidade

Não publique detalhes de vulnerabilidades em issues públicas. Se a aba **Security** do repositório oferecer **Report a vulnerability**, utilize-a. Caso contrário, abra uma issue solicitando apenas um canal de contato privado.

Apenas a versão mais recente na branch `main` recebe correções.

## Escopo

O portal é uma aplicação estática: não possui código de servidor, contas de usuário, cookies ou banco de dados. Os pontos principais de controle são:

- **Badges:** A validação aceita apenas `.png`, `.webp`, `.jpg` e `.svg` dentro de `portal/badges/`, recusando links externos e arquivos SVG com scripts, event handlers, animações, conteúdo embutido, `DOCTYPE` ou referências externas. Trata-se de uma barreira preventiva, não de um sanitizador completo: utilize apenas imagens de origem confiável.
- **Headers:** `public/staticwebapp.config.json` define uma Content Security Policy restrita aos arquivos do próprio portal, além de HSTS, `X-Frame-Options: DENY` e `X-Content-Type-Options: nosniff`.
- **Dependências:** As versões são fixadas exatamente, scripts de instalação são desabilitados (`--ignore-scripts`) e o CI executa `bun audit`.
- **Deployment:** O token de deployment do Azure fica restrito ao GitHub Environment `production` (apenas branch `main`, sem bypass administrativo) e nunca é exposto a Pull Requests de forks ou ao Dependabot. Veja [docs/deployment-azure.md](docs/deployment-azure.md).

Todo conteúdo em `portal/` torna-se público após o deployment. Não inclua dados privados (como números de registro de candidato ou identificadores internos) nos arquivos JSON.
