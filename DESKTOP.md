# JARVIS Desktop para Windows

O JARVIS Desktop mantém o agente local na bandeja do sistema. Fechar a janela oculta o aplicativo; use o menu da bandeja para reabri-lo ou sair.

## Interface 1.2.0

- Central de comando redesenhada com estados visuais do microfone.
- Atalhos rápidos clicáveis para aplicativos e sites.
- Campo para digitar comandos.
- Preferências para iniciar com o Windows e ativar escuta automaticamente.

## Controle por voz

- Diga "JARVIS" seguido de um comando.
- Aplicativos: consulta os atalhos do menu Iniciar e aplicativos registrados pelo Windows.
- Sites: atalhos para serviços comuns, URLs HTTP/HTTPS e pesquisa web quando o endereço não é conhecido.
- O fechamento de programas segue restrito à lista explícita de aplicativos permitidos.

Exemplos:
- "JARVIS, abra o Photoshop", "Word", "Excel", "Spotify" ou outro programa que apareça no menu Iniciar.
- "JARVIS, abra WhatsApp", "Discord", "Instagram", "ChatGPT", "Gemini", "Canva" ou "Figma".
- "JARVIS, abra github.com".
- "JARVIS, pesquise editor de vídeo gratuito".

Programas portáteis ou sem atalho/registro no menu Iniciar podem não ser localizados. Sites desconhecidos abrem uma pesquisa para que a pessoa escolha o resultado correto.

O reconhecimento de voz contínuo depende do serviço de fala do Chromium e de conexão com a internet. A palavra de ativação é processada pelo reconhecimento de fala do navegador; não é um detector offline dedicado.

## Segurança

O agente não executa comandos arbitrários do terminal. Os atalhos e identificadores de aplicativos vêm do Windows. Endereços web são limitados a HTTP e HTTPS. O fechamento continua restrito à lista explícita de programas, pois encerrar processos à força pode descartar alterações não salvas.

## Gerar o instalador

Execute `npm install` e depois `npm run desktop:build -- --publish never`.

O instalador NSIS é gerado em `release/`. O workflow do GitHub Actions também valida a sintaxe, compila o painel e gera o instalador Windows.
