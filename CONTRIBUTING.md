# Contribuindo com o J.A.R.V.I.S

Obrigado por considerar contribuir.

## Antes de começar

1. Abra uma issue para descrever bugs ou propor mudanças maiores.
2. Verifique se a alteração não duplica uma funcionalidade existente.
3. Nunca inclua chaves, tokens, arquivos `.env`, certificados ou dados pessoais.
4. Para mudanças no Supabase, inclua uma migration versionada e políticas RLS apropriadas.
5. Para mudanças nas Edge Functions, mantenha a autenticação, validação de entrada e rate limiting.

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local
npm run dev
```

No Windows, para testar o agente Desktop:

```bash
npm run desktop:dev
```

## Qualidade

Antes de abrir um pull request:

- Execute `npm run build`.
- Execute `npm audit`.
- Para mudanças no Desktop, valide os arquivos com `node --check desktop/main.cjs`, `node --check desktop/preload.cjs` e `node --check desktop/renderer.js`.
- Inclua testes para lógica nova sempre que possível.
- Não reduza a segurança do Electron nem desative JWT nas funções de IA.

## Pull requests

- Use um título objetivo, de preferência no formato `tipo: resumo`.
- Explique o problema, a solução e como testar.
- Inclua capturas de tela quando alterar a interface.
- Informe migrations, secrets ou configurações externas necessárias.
- Mantenha o escopo do PR pequeno e revisável.
