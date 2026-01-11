Backend (Express + Socket.io + Prisma)

Setup rápido:

1. Copie `.env.example` para `.env` e configure `DATABASE_URL`.
2. Instale dependências:

   cd backend
   npm install

3. Gere Prisma client e rode migração (local):

   npx prisma generate
   npx prisma migrate dev --name init

4. Rodar em dev:

   npm run dev

API endpoints:
- GET /products
- POST /orders
- GET /orders/table/:tableId
- PATCH /orders/:id/status
- PUT /tables/:id/close

Socket events:
- join_table (payload: tableId)
- join_kitchen
- new_order (server emits 'kitchen_update' to cozinha)
- kitchen_update (server -> cozinha)
- order_status_changed (server -> mesa_X)
