import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import productsRouter from './routes/products';
import ordersRouter from './routes/orders';
import tablesRouter from './routes/tables';
import reportsRouter from './routes/reports';
import configRouter from './routes/config';
import restaurantsRouter from './routes/restaurants';
import prisma from './prismaClient';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Rotas públicas (sem autenticação)
app.use('/api/config', configRouter);

// Rotas admin
app.use('/api/admin/restaurants', restaurantsRouter);

// Rotas privadas
app.use('/products', productsRouter);
app.use('/orders', ordersRouter(io));
app.use('/tables', tablesRouter(io));
app.use('/reports', reportsRouter);

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);

  socket.on('join_table', (tableId: number) => {
    socket.join(`mesa_${tableId}`);
    console.log(`socket ${socket.id} joined mesa_${tableId}`);
  });

  socket.on('join_kitchen', () => {
    socket.join('cozinha');
    console.log(`socket ${socket.id} joined cozinha`);
  });

  socket.on('new_order', (payload) => {
    // payload should include order data; server will create order via REST normally
    io.to('cozinha').emit('kitchen_update', payload);
  });
});

const PORT = Number(process.env.PORT) || 4000;

server.listen(PORT, async () => {
  console.log(`Server listening on ${PORT}`);
  try {
    await prisma.$connect();
    console.log('Connected to database');
  } catch (err) {
    console.error('Prisma connection error', err);
  }
});
