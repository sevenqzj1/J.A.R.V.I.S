# JARVIS Desktop para Windows

O aplicativo Electron mantém o agente local ativo na bandeja do sistema. Fechar a janela oculta o aplicativo; use o menu da bandeja para reabri-lo ou sair.

## Recursos

- Palavra de ativação por reconhecimento de fala: "JARVIS".
- Busca de aplicativos instalados por nome nos atalhos do menu Iniciar e na lista de aplicativos do Windows.
- Atalhos diretos para sites conhecidos e abertura de qualquer domínio HTTP/HTTPS informado.
- Pesquisa no navegador quando um site solicitado não tem endereço conhecido.
- Opção para iniciar com o Windows.
- Resposta falada em português brasileiro.
- Campo para digitar comandos manualmente.

## Exemplos

- "JARVIS, abra o Chrome" / "JARVIS, feche o Chrome".
- "JARVIS, abra o Photoshop", "Word", "Excel", "Spotify" ou outro programa que apareça no menu Iniciar.
- "JARVIS, abra o site da minha escola".
- "JARVIS, abra github.com".
- "JARVIS, abra WhatsApp", "Discord", "Instagram", "ChatGPT", "Gemini", "Canva" ou "Figma".
- "JARVIS, pesquise editor de vídeo gratuito".

Aplicativos são localizados usando os atalhos do menu Iniciar e os aplicativos registrados pelo Windows. Programas portáteis ou que não criam atalhos podem não ser encontrados. Para nomes de sites desconhecidos, o JARVIS abre uma pesquisa em vez de adivinhar um domínio.

O reconhecimento de voz contínuo depende do serviço de fala do Chromium e de conexão com a internet. A palavra de ativação é processada pelo reconhecimento de fala do navegador; não é um detector offline dedicado.

## Segurança

O processo principal não oferece execução arbitrária de comandos. Os atalhos e identificadores de aplicativos são obtidos do Windows. Endereços web são limitados aos protocolos HTTP e HTTPS; esquemas como javascript:, file: e comandos de terminal não são executados. Fechar aplicativos permanece limitado à lista explícita de programas conhecida, pois encerramento forçado pode descartar alterações não salvas.

## Gerar o instalador

Execute npm install e depois npm run desktop:build.

O instalador NSIS é gerado em release/. O workflow GitHub Actions também gera o instalador e publica o EXE como artefato de execução.
