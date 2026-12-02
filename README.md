# Comandas de Restaurante

## Suposições
- Ambiente local é Windows/MySQL 8 com o Workbench gerenciando os bancos.
- Cada comanda permanece ligada às mesas escolhidas até o fechamento.
- Pagamento é simulado e deve ter valor exatamente igual ao total.
- Somente o garçom responsável ou gerente altera/paga uma comanda.
- `comandas_test` replica o schema completo de `comandas`.
- O limite por IP é em memória e vale apenas em uma instância.
- O JWT fica em cookie httpOnly; não há credencial em localStorage.
- Em rede local sem HTTPS o PIN trafega sem criptografia; produção exige HTTPS.

## Banco local
1. Abra o MySQL Workbench e execute `db/01_criar_banco_e_usuario.sql`.
2. Troque a senha placeholder antes de executar o script.
3. Execute `db/02_schema.sql` e `db/03_cardapio.sql`.
4. Para testes, aplique `db/02_schema.sql` em `comandas_test`, trocando `USE comandas;` por `USE comandas_test;`.

## Configuração
```powershell
Copy-Item .env.example .env.local
```
Preencha `DB_*` e defina um `JWT_SECRET` com pelo menos 32 caracteres.

```powershell
npm install
npm run garcom:criar -- --nome "Ana" --papel gerente
npm run dev
```
Crie o primeiro usuário como gerente. Não existe usuário/PIN padrão.

## Testes
```powershell
npm test
```
Para os testes reais de concorrência, defina `DB_TEST=1` e configure `DB_TEST_HOST`, `DB_TEST_USER`, `DB_TEST_PASSWORD`. Garanta que `comandas_test` contenha o schema completo.

## Operação
- `npm run build` gera a aplicação standalone.
- `npm run start` inicia o servidor Node contínuo.
- Reinicie o servidor após alterar variáveis de ambiente.
- Alterações diretas em `menu_items` afetam novos itens; snapshots já gravados não mudam.

## Fluxo manual
1. Faça login.
2. Selecione mesas adjacentes livres, por exemplo 1 e 2.
3. Abra a comanda.
4. Adicione itens, quantidade e observação.
5. Confirme o pagamento pelo total exibido.
6. Confira as mesas livres e o registro em `/historico`.

## Segurança e decisões
- Não há tela de administração.
- Mesas não são alteradas depois da abertura.
- Comanda fechada é imutável.
- O pool usa singleton global e toda transação usa uma conexão própria.
- A rede local HTTP não protege o PIN no transporte; use HTTPS em produção.
