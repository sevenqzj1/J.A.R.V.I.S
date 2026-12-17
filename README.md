# J.A.R.V.I.S — Personal Intelligence System

<p align="center">
  <strong>Seu centro de comando inteligente.</strong><br>
  Um ambiente pessoal para reunir inteligência artificial, tarefas, voz, integrações e controle do computador.
</p>

<p align="center">
  <a href="https://github.com/sevenqzj1/J.A.R.V.I.S">
    <img src="https://img.shields.io/badge/Projeto-J.A.R.V.I.S-071b2b?style=for-the-badge" alt="J.A.R.V.I.S">
  </a>
  <img src="https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Electron-39-47848f?style=for-the-badge&logo=electron&logoColor=white" alt="Electron">
  <img src="https://img.shields.io/badge/Supabase-Backend-3fcf8e?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase">
</p>

---

## Índice

- [Visão geral](#-visão-geral)
- [Demonstração](#-demonstração)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura e tecnologias](#-arquitetura-e-tecnologias)
- [Estrutura do repositório](#-estrutura-do-repositório)
- [Requisitos](#-requisitos)
- [Instalação e execução local](#-instalação-e-execução-local)
- [Configuração do Supabase](#-configuração-do-supabase)
- [Variáveis de ambiente](#-variáveis-de-ambiente)
- [Inteligência artificial](#-inteligência-artificial)
- [Assistente de voz](#-assistente-de-voz)
- [Google Calendar](#-google-calendar)
- [Aplicativo Desktop para Windows](#-aplicativo-desktop-para-windows)
- [Build e publicação](#-build-e-publicação)
- [Deploy no Render](#-deploy-no-render)
- [Segurança](#-segurança)
- [Limitações conhecidas](#-limitações-conhecidas)
- [Solução de problemas](#-solução-de-problemas)
- [Contribuição](#-contribuição)
- [Licença](#-licença)

---

## 🧠 Visão geral

O **J.A.R.V.I.S (Just A Rather Very Intelligent System)** é um projeto de assistente pessoal e central de comando digital. A proposta é oferecer uma interface única para interagir com recursos de inteligência artificial, organizar atividades e acessar ferramentas do ambiente de trabalho.

O projeto é dividido em duas partes:

1. **Painel Web:** interface construída com React e TypeScript, com autenticação, núcleo de IA, conversas, tarefas, calendário, preferências e atalhos para integrações.
2. **JARVIS Desktop:** aplicativo para Windows construído com Electron. Ele mantém um agente local disponível na bandeja do sistema, recebe comandos e pode abrir aplicativos e sites.

O sistema utiliza o Supabase como camada de autenticação e backend para as funções de IA. O modelo Gemini é acessado pelo servidor, sem expor a chave de API no navegador.

> **Status:** projeto em desenvolvimento contínuo. As funcionalidades descritas como disponíveis correspondem ao código presente neste repositório. Integrações que aparecem como atalhos ou módulos de interface não significam, necessariamente, uma conexão completa com APIs externas.

## 🌐 Demonstração

- **Painel Web:** https://jarvis-command-center-dl3u.onrender.com
- **Repositório:** https://github.com/sevenqzj1/J.A.R.V.I.S
- **Documentação do Desktop:** [DESKTOP.md](./DESKTOP.md)
- **Builds e versões:** [GitHub Actions](https://github.com/sevenqzj1/J.A.R.V.I.S/actions) · [Releases](https://github.com/sevenqzj1/J.A.R.V.I.S/releases)

A disponibilidade do painel depende do serviço de hospedagem e da configuração do Supabase.

## ✨ Funcionalidades

### Painel Web

- Interface de central de comando com núcleo visual animado e interativo.
- Autenticação com conta Google por meio do Supabase Auth.
- Chat com o Gemini por uma Supabase Edge Function.
- Respostas em streaming no painel de conversa.
- Entrada de texto e reconhecimento de voz pelo navegador.
- Reprodução de respostas por voz usando a função de voz do backend.
- Seleção de voz do assistente.
- Gerenciamento local de tarefas: criar, concluir e remover.
- Histórico de conversas salvo no armazenamento local do navegador.
- Preferência de tema claro ou escuro.
- Pesquisa e navegação entre os módulos do painel.
- Assistente para preparar eventos do Google Calendar.
- Atalhos para serviços como GitHub, VS Code, Gmail, Google Calendar, Notion, Google Drive, Render e YouTube.
- Layout adaptável para diferentes tamanhos de tela.

### JARVIS Desktop para Windows

- Aplicativo nativo empacotado com Electron.
- Execução em segundo plano na bandeja do sistema.
- Inicialização com o Windows, quando habilitada.
- Ativação por voz com a palavra-chave **“JARVIS”**, seguida do comando.
- Abertura de aplicativos instalados identificados pelo menu Iniciar do Windows.
- Atalhos para aplicativos conhecidos, como Chrome, VS Code, Bloco de Notas, Calculadora, Explorador de Arquivos, Paint e Gerenciador de Tarefas.
- Abertura de sites conhecidos, endereços HTTP/HTTPS e pesquisas na web.
- Fechamento restrito a uma lista explícita de aplicativos permitidos.
- Verificação e instalação de atualizações publicadas no GitHub Releases.

### Exemplos de comandos

No aplicativo Desktop, alguns exemplos são:

- “JARVIS, abra o Chrome.”
- “JARVIS, abra o VS Code.”
- “JARVIS, abra o Spotify.”
- “JARVIS, abra o GitHub.”
- “JARVIS, abra github.com.”
- “JARVIS, pesquise editor de vídeo gratuito.”

O reconhecimento de aplicativos instalados depende de eles estarem registrados no Windows ou possuírem um atalho compatível no menu Iniciar.

## 🧩 Arquitetura e tecnologias

| Tecnologia | Utilização |
|---|---|
| React 19 | Construção da interface do painel |
| TypeScript 5.7 | Tipagem e organização do código |
| Vite 6 | Servidor de desenvolvimento e build web |
| Lucide React | Ícones da interface |
| Supabase Auth | Autenticação e sessão |
| Supabase Edge Functions | Backend para comunicação com os serviços de IA |
| Google Gemini | Modelo de inteligência artificial |
| Gemini TTS | Geração de respostas em áudio pelo backend |
| Electron 45 | Aplicativo Desktop para Windows |
| electron-updater | Verificação e instalação de atualizações |
| electron-builder 26 | Empacotamento do instalador Windows |
| GitHub Actions | Automação de validação, build e publicação |
| Render | Hospedagem do painel web |

### Fluxo simplificado

```text
                         J.A.R.V.I.S
                              |
               +--------------+--------------+
               |                             |
          PAINEL WEB                   JARVIS DESKTOP
        React + TypeScript                 Electron
               |                             |
       Supabase Auth                 Agente local Windows
               |
       Supabase Edge Functions
               |
        Google Gemini API
               |
        Resposta para o painel

  Google Calendar: criação de link com os dados do evento
  Armazenamento local: tarefas, conversas e preferências do navegador
  GitHub Actions: build e publicação do Desktop
  Render: hospedagem do painel web
```

## 📁 Estrutura do repositório

Estrutura dos arquivos atualmente presentes na branch principal:

```text
J.A.R.V.I.S/
│
├── .github/
│   ├── dependabot.yml              # Atualizações automáticas de dependências e Actions
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   └── feature_request.yml
│   ├── pull_request_template.md
│   ├── dependabot.yml
│   └── workflows/
│       └── build-desktop.yml       # Auditoria, validação e build do Desktop
│
├── supabase/
│   ├── config.toml                 # Política verify_jwt das Edge Functions
│   ├── functions/
│   │   ├── jarvis-chat/index.ts    # Gemini Chat, autenticação e limite por usuário
│   │   ├── jarvis-voice/index.ts   # Gemini TTS, autenticação e limite por usuário
│   │   └── jarvis-google-calendar/index.ts # OAuth e callback do Calendar
│   └── migrations/
│       └── 20261217113136_jarvis_user_rate_limits.sql
│
├── desktop/
│   ├── index.html                  # Interface do agente Desktop
│   ├── main.cjs                    # Processo principal Electron e agente Windows
│   ├── preload.cjs                 # Ponte segura entre Electron e interface
│   ├── renderer.js                 # Lógica da interface Desktop
│   └── style.css                   # Estilos do Desktop
│
├── src/
│   ├── enhancements.css            # Ajustes visuais complementares
│   ├── main.tsx                    # Entrada da aplicação React
│   ├── orb-interaction.ts          # Interações do núcleo visual
│   ├── style.css                   # Estilos da aplicação
│   └── vite-env.d.ts               # Tipos do ambiente Vite
│
├── .env.example                    # Modelo seguro das variáveis públicas do painel
├── .gitignore                      # Exclusão de segredos e artefatos locais
├── App.tsx                         # Aplicação principal do painel Web
├── CONTRIBUTING.md                 # Guia de contribuição
├── DESKTOP.md                      # Documentação específica do Desktop
├── index.html                      # Documento HTML do painel
├── package.json                    # Dependências, scripts e configuração Electron
├── render.yaml                     # Configuração de deploy no Render
├── style.css                       # Estilos globais
├── tsconfig.json                   # Configuração TypeScript
└── vite.config.ts                  # Configuração Vite
```

**Observação sobre a estrutura:** o arquivo `src/main.tsx` importa o componente principal de `../App`, portanto o painel atualmente utiliza o `App.tsx` da raiz. O arquivo `src/App.tsx` permanece no repositório, mas não é a entrada usada por esse import.

## 💻 Requisitos

Para desenvolver e executar o projeto localmente:

- Windows, macOS ou Linux para o painel Web.
- Windows para executar e testar os recursos locais do JARVIS Desktop.
- Node.js 22 ou superior (o workflow de build utiliza Node.js 22).
- npm.
- Git.
- Projeto Supabase configurado.
- Chave de API do Google Gemini para habilitar as funções de IA.

O reconhecimento de voz depende do suporte do navegador ao Web Speech API e, em geral, de uma conexão com a internet.

## 🚀 Instalação e execução local

### 1. Clonar o repositório

```bash
git clone https://github.com/sevenqzj1/J.A.R.V.I.S.git
cd J.A.R.V.I.S
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA_DO_SUPABASE
```

Também é aceita a variável legada `VITE_SUPABASE_ANON_KEY` como alternativa à chave publicável.

Use os valores do seu próprio projeto Supabase. Não publique arquivos de ambiente nem credenciais privadas.

### 4. Iniciar o painel

```bash
npm run dev
```

O Vite informa no terminal o endereço local, normalmente:

```text
http://localhost:5173
```

### 5. Gerar o build de produção

```bash
npm run build
```

Os arquivos otimizados serão gerados na pasta `dist/`.

Para testar o build localmente:

```bash
npm run preview
```

## 🔐 Configuração do Supabase

O painel utiliza o Supabase Auth para autenticação Google e Edge Functions para comunicação com o Gemini e geração de áudio.

### 1. Criar ou selecionar um projeto

Acesse https://supabase.com/dashboard e selecione o projeto que será utilizado pelo JARVIS.

### 2. Configurar as variáveis do painel

Em **Project Settings → API**, obtenha:

- Project URL.
- Publishable key (ou a chave anon legada).

Configure esses valores no `.env.local` durante o desenvolvimento e nas variáveis de ambiente do Render em produção.

### 3. Configurar autenticação Google

No painel Supabase:

1. Abra **Authentication → Providers**.
2. Habilite o provedor Google.
3. Configure as credenciais OAuth do Google Cloud.
4. Em **Authentication → URL Configuration**, adicione as URLs de retorno utilizadas no desenvolvimento e na hospedagem.
5. Confirme que o domínio publicado está autorizado no provedor OAuth.

Para desenvolvimento local, inclua a URL local utilizada pelo Vite. Para produção, utilize o domínio real do painel.

### 4. Configurar as Edge Functions

As implementações estão versionadas em `supabase/functions/`:

| Função | Autenticação | Responsabilidade |
|---|---|---|
| `jarvis-chat` | JWT obrigatório | Enviar mensagens ao Gemini e retornar respostas em streaming |
| `jarvis-voice` | JWT obrigatório | Gerar áudio a partir do texto do assistente |
| `jarvis-google-calendar` | JWT na inicialização OAuth; callback público com state de uso único | Conectar e operar o Google Calendar |

As funções `jarvis-chat` e `jarvis-voice` verificam o JWT na plataforma e validam a identidade com Supabase Auth antes de chamar o Gemini. Ambas aplicam limite por usuário em janela de 60 segundos: 20 chamadas de chat e 12 gerações de voz. O limite é armazenado no banco e aplicado por uma função SQL atômica.

A função `jarvis-google-calendar` mantém `verify_jwt = false` porque o callback OAuth do Google não envia o JWT do usuário. A rota de início exige sessão autenticada e o callback valida um `state` aleatório, de uso único e com expiração. Não altere essa configuração sem redesenhar o fluxo OAuth.

Para implantar ou atualizar as funções, utilize a Supabase CLI no projeto correto:

```bash
supabase functions deploy jarvis-chat
supabase functions deploy jarvis-voice
supabase functions deploy jarvis-google-calendar
```

O arquivo `supabase/config.toml` registra a política de JWT para evitar divergência entre ambiente local e produção.

### 5. Configurar a chave Gemini no servidor

Cadastre a chave como secret da Edge Function:

```bash
supabase secrets set GEMINI_API_KEY=SUA_CHAVE_GEMINI
```

A chave deve permanecer no ambiente seguro do Supabase. **Nunca** coloque `GEMINI_API_KEY` em variáveis `VITE_*`, no código do navegador ou em commits.

> O código das funções JARVIS está versionado em `supabase/functions/`. Os secrets de produção continuam configurados diretamente no Supabase e nunca devem ser adicionados ao Git.

Documentação oficial: https://supabase.com/docs/guides/functions

## ⚙️ Variáveis de ambiente

| Variável | Onde configurar | Finalidade |
|---|---|---|
| `VITE_SUPABASE_URL` | Web / Render | URL do projeto Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Web / Render | Chave pública do cliente Supabase |
| `VITE_SUPABASE_ANON_KEY` | Web / Render | Alternativa legada para a chave pública |
| `GEMINI_API_KEY` | Secrets do Supabase | Chave privada utilizada pelo backend de IA |
| `SUPABASE_SERVICE_ROLE_KEY` | Ambiente interno das Edge Functions | Acesso privilegiado usado exclusivamente para aplicar rate limiting; nunca expor no frontend |

As variáveis com prefixo `VITE_` são incorporadas ao bundle do frontend. Portanto, só devem conter informações que possam ser expostas ao navegador, como a chave pública do Supabase.

Não compartilhe tokens OAuth, service role keys, chaves privadas ou arquivos `.env`.

## 🤖 Inteligência artificial

O painel envia as mensagens para a função `jarvis-chat` do Supabase. Essa função utiliza o Gemini no backend e devolve a resposta para a interface.

O fluxo é:

1. O usuário envia uma mensagem pelo painel.
2. O frontend obtém a sessão autenticada.
3. A requisição é encaminhada à Edge Function `jarvis-chat`.
4. O backend utiliza a chave `GEMINI_API_KEY` protegida nos secrets do Supabase.
5. A resposta é apresentada na conversa.

A reprodução por voz utiliza a função `jarvis-voice`, que recebe o texto e a voz selecionada e retorna o áudio.

**Importante:** a chave de API não deve ser chamada diretamente pelo frontend. O backend é responsável por proteger credenciais e controlar o acesso.

### Sequência de uma mensagem

```mermaid
sequenceDiagram
    actor U as Usuário
    participant W as Painel React
    participant A as Supabase Auth
    participant E as Edge Function jarvis-chat
    participant D as Banco Supabase
    participant G as Gemini API

    U->>W: Envia mensagem
    W->>A: Obtém sessão/JWT
    W->>E: POST + JWT + mensagem
    E->>E: verify_jwt + auth.getUser()
    E->>D: consume_jarvis_rate_limit(user_id, chat)
    D-->>E: permitido / limite excedido
    E->>G: Solicita resposta em streaming
    G-->>E: Eventos de texto
    E-->>W: SSE com deltas e conclusão
    W-->>U: Exibe resposta progressivamente
```

## 🎙️ Assistente de voz

No painel Web, o usuário pode utilizar o microfone para converter fala em texto e revisar o comando antes de enviá-lo.

No Desktop, o agente local oferece comandos para abrir aplicativos e sites. A palavra de ativação é reconhecida pelo serviço de fala do Chromium; não se trata de um detector offline dedicado.

Exemplos:

```text
JARVIS, abra o Chrome
JARVIS, abra o Visual Studio Code
JARVIS, abra o WhatsApp
JARVIS, abra github.com
JARVIS, pesquise ferramentas de programação
```

O reconhecimento contínuo depende do serviço de fala do Chromium e de conexão com a internet. Aplicativos portáteis ou sem atalhos/registro no menu Iniciar podem não ser encontrados.

## 📅 Google Calendar

O módulo de calendário permite preencher os dados de um compromisso e abrir o formulário oficial do Google Calendar com as informações preparadas.

**O evento só é criado depois que o usuário revisa e confirma o salvamento no Google Calendar.** O painel não realiza, nesta implementação, uma gravação direta e silenciosa na agenda por meio da API do Google.

## 🖥️ Aplicativo Desktop para Windows

O JARVIS Desktop é construído com Electron e possui processo principal, preload e interface própria.

### Executar em modo de desenvolvimento

```bash
npm install
npm run desktop:dev
```

### Gerar o instalador

```bash
npm run desktop:build -- --publish never
```

O instalador NSIS será gerado na pasta:

```text
release/
```

### Atualizações automáticas

O aplicativo empacotado verifica atualizações no GitHub Releases. Quando uma versão nova é encontrada, o download ocorre em segundo plano e o usuário pode reiniciar o JARVIS para concluir a instalação.

A versão oficial deve ser publicada pelo workflow **Build JARVIS Desktop**, com a opção `publish_release` habilitada.

Instalações antigas que não possuem o atualizador integrado precisam receber uma instalação manual da versão que introduziu esse recurso. Depois disso, as versões seguintes podem ser instaladas pelo atualizador.

Consulte [DESKTOP.md](./DESKTOP.md) para detalhes sobre comportamento, segurança, comandos e distribuição.

## 🏗️ Build e publicação

### Build local do painel

```bash
npm run build
```

### Build local do Desktop

```bash
npm run desktop:build -- --publish never
```

### GitHub Actions

O workflow está em:

```text
.github/workflows/build-desktop.yml
```

Ele executa:

1. Checkout do repositório.
2. Configuração do Node.js 22.
3. Instalação das dependências.
4. Validação da sintaxe dos arquivos do agente Desktop.
5. Build do painel Web.
6. Geração do instalador Windows.
7. Upload do instalador como artefato do workflow.

Para publicar uma Release oficial:

1. Abra a aba **Actions** do repositório.
2. Selecione **Build JARVIS Desktop**.
3. Clique em **Run workflow**.
4. Marque `publish_release = true`.
5. Execute e acompanhe o resultado do workflow.

A publicação utiliza o `GITHUB_TOKEN` fornecido pelo GitHub Actions e as permissões configuradas no workflow.

## ☁️ Deploy no Render

O arquivo `render.yaml` define o painel como um serviço estático.

Configuração utilizada:

- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Runtime: Static Site

No Render:

1. Crie um novo **Static Site** conectado ao repositório.
2. Selecione a branch que deseja publicar.
3. Configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Salve e execute o deploy.
5. Configure o domínio publicado nas URLs permitidas do Supabase Auth e do Google OAuth.

Não configure a chave privada do Gemini no Render frontend. Ela deve permanecer nos secrets do Supabase.

## 🛡️ Segurança

O projeto adota as seguintes proteções:

- `jarvis-chat` e `jarvis-voice` exigem JWT válido e confirmam o usuário com Supabase Auth.
- Rate limiting persistente por usuário: 20 chamadas de chat/minuto e 12 gerações de voz/minuto. Se a verificação de limite falhar, a função bloqueia a chamada ao Gemini.
- Corpos JSON validados no servidor, com limite de tamanho, formato e comprimento dos textos.
- Chaves Gemini e service role permanecem nos secrets do Supabase.
- Electron executa com `contextIsolation: true`, `nodeIntegration: false` e `sandbox: true`.
- CSP do Desktop bloqueia scripts remotos, objetos, frames e formulários.
- IPC valida a janela e o frame remetentes antes de aceitar comandos.
- Aplicativos são iniciados por `execFile`, com executável permitido e argumentos separados; texto do usuário não é passado a um shell.
- Fechar aplicativos exige confirmação explícita em uma janela nativa.
- GitHub Actions utiliza versões fixadas por SHA e executa `npm audit`.
- Dependabot acompanha atualizações de dependências e Actions.
- `.gitignore` bloqueia arquivos de ambiente e certificados; use `.env.example` apenas como modelo.

Boas práticas para quem desenvolve:

- Não envie arquivos `.env` para o Git.
- Não publique chaves privadas ou tokens.
- Restrinja as permissões das credenciais OAuth.
- Valide autorização nas Edge Functions.
- Utilize políticas adequadas de RLS caso novas tabelas sejam adicionadas ao Supabase.
- Revise alterações no agente Desktop antes de publicar uma versão.

## ⚠️ Limitações conhecidas

- O reconhecimento de voz depende do navegador/Chromium e de conexão com a internet.
- O reconhecimento de fala pode não estar disponível em todos os navegadores.
- O agente Desktop é direcionado ao Windows.
- Aplicativos sem atalho ou registro compatível no menu Iniciar podem não ser localizados.
- Sites desconhecidos podem abrir uma pesquisa para seleção manual.
- Tarefas, conversas e preferências do painel são armazenadas localmente no navegador nesta versão; não são sincronizadas automaticamente entre dispositivos.
- O Google Calendar abre um formulário preenchido, mas exige confirmação manual para salvar o evento.
- As integrações exibidas no painel podem funcionar como atalhos e não necessariamente como integrações completas por API.
- As funções `jarvis-chat` e `jarvis-voice` precisam estar implantadas no Supabase para os recursos correspondentes funcionarem.

## 🧰 Solução de problemas

### O painel informa que o Supabase não está configurado

Confira se as variáveis abaixo estão preenchidas corretamente:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Depois de alterar variáveis locais, reinicie o servidor Vite. No Render, execute um novo deploy após salvar as variáveis.

### O login Google não funciona

Verifique:

- Se o provedor Google está habilitado no Supabase.
- Se Client ID e Client Secret estão corretos.
- Se a URL de callback do Supabase está cadastrada no Google Cloud.
- Se a URL do painel está permitida em Authentication → URL Configuration.

### O Gemini não responde

Confira:

- Se a Edge Function `jarvis-chat` está implantada.
- Se o secret `GEMINI_API_KEY` existe no projeto Supabase.
- Se a função está recebendo uma sessão válida.
- Os logs da Edge Function e os limites da API Gemini.

### O recurso de voz não funciona

- Permita o acesso ao microfone no navegador.
- Utilize um navegador compatível com Web Speech API.
- Verifique a conexão com a internet.
- Confira se o Windows está utilizando o microfone correto.

### O Desktop não encontra um aplicativo

O aplicativo precisa possuir um atalho ou registro reconhecido pelo Windows. Aplicativos portáteis podem não aparecer na busca automática.

### O instalador não aparece no GitHub Actions

Abra o workflow e verifique se o job terminou com sucesso. O artefato é publicado a partir de `release/*.exe`; falhas no build impedem o upload.

## 🤝 Contribuição

Contribuições, correções e sugestões são bem-vindas.

1. Faça um fork do projeto.
2. Crie uma branch para sua alteração:

   ```bash
   git checkout -b feature/minha-melhoria
   ```

3. Faça alterações pequenas e objetivas.
4. Execute as verificações necessárias:

   ```bash
   npm run build
   node --check desktop/main.cjs
   node --check desktop/preload.cjs
   node --check desktop/renderer.js
   ```

5. Faça um commit descritivo:

   ```bash
   git commit -m "docs: atualiza documentação do projeto"
   ```

6. Envie a branch e abra um Pull Request.

Ao contribuir com recursos que acessam o computador, priorize permissões explícitas, validação de entrada e execução segura.

## 📄 Licença

Nenhum arquivo de licença foi identificado na estrutura atual do repositório. Até que uma licença seja adicionada, não presuma que o código esteja liberado para redistribuição, modificação ou uso comercial.

---

<p align="center">
  <strong>J.A.R.V.I.S — PERSONAL INTELLIGENCE SYSTEM</strong><br>
  <sub>Um centro de comando em evolução contínua.</sub>
</p>
