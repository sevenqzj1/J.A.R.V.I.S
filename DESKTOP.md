# JARVIS Desktop para Windows

O aplicativo Electron mantém o agente local ativo na bandeja do sistema. Fechar a janela oculta o aplicativo; use o menu da bandeja para reabri-lo ou sair.

## Recursos iniciais

- Palavra de ativação por reconhecimento de fala: "JARVIS".
- Comandos em português para abrir e fechar uma lista permitida de aplicativos.
- Atalhos de voz para sites conhecidos.
- Opção para iniciar com o Windows.
- Resposta falada em português brasileiro.
- Campo para digitar comandos manualmente.

## Comandos disponíveis

- "JARVIS, abra o Chrome" / "JARVIS, feche o Chrome".
- "JARVIS, abra o VS Code" / "JARVIS, feche o VS Code".
- "JARVIS, abra a calculadora".
- "JARVIS, abra o Bloco de Notas".
- "JARVIS, abra o Explorador de Arquivos".
- "JARVIS, abra o Paint".
- "JARVIS, abra o Gerenciador de Tarefas".
- "JARVIS, abra o GitHub", "Gmail", "Google Calendar", "Drive", "YouTube", "Render", "Notion" ou "painel JARVIS".

O reconhecimento de voz contínuo depende do serviço de fala do Chromium e de conexão com a internet. A palavra de ativação é processada pelo reconhecimento de fala do navegador; não é um detector offline dedicado.

## Segurança

O processo principal não oferece execução arbitrária de comandos. Os nomes de executáveis e processos são definidos em uma lista permitida. Fechar um aplicativo usa encerramento forçado do processo e pode descartar alterações não salvas.

## Gerar o instalador

Execute npm install e depois npm run desktop:build.

O instalador NSIS é gerado em release/. O workflow GitHub Actions também gera o instalador e publica o EXE como artefato de execução.
