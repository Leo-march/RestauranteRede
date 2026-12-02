# Deploy em servidor Node

O app deve ser executado com `next build` e `next start` ou na imagem Docker, como servidor Node contínuo. Não use ambiente serverless: o pool mysql2 singleton requer uma instância persistente.

Variáveis obrigatórias: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `NODE_ENV=production`.

Use HTTPS em produção. Rode os scripts SQL no MySQL da nuvem ou migre via MySQL Workbench Data Export/Import. Não coloque credenciais em Dockerfile ou código.

Build: `docker build -f deploy/Dockerfile -t comandas .`  
Execução: `docker run -p 3000:3000 --env-file .env.production comandas`
Healthcheck: `GET /api/health`.
