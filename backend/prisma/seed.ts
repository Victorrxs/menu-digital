import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Limpar dados existentes
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.table.deleteMany();

  // Criar produtos
  const products = await prisma.product.createMany({
    data: [
      // Entradas
      { name: 'Edamame', description: 'Vagens de soja levemente salgadas', price: 18.0, category: 'entrada', image_url: null, is_available: true },
      { name: 'Gyoza', description: 'Deliciosos dumplings fritos recheados', price: 24.0, category: 'entrada', image_url: null, is_available: true },
      { name: 'Sunomono', description: 'Salada de pepino japonês com molho agridoce', price: 22.0, category: 'entrada', image_url: null, is_available: true },
      
      // Sushi
      { name: 'Sushi de Salmão', description: 'Fatia premium de salmão sobre arroz especial', price: 38.0, category: 'sushi', image_url: null, is_available: true },
      { name: 'Sushi de Atum', description: 'Atum fresco sobre arroz vinagrado', price: 42.0, category: 'sushi', image_url: null, is_available: true },
      { name: 'Nigiri de Camarão', description: 'Camarão cozido sobre arroz saboroso', price: 36.0, category: 'sushi', image_url: null, is_available: true },
      
      // Sashimi
      { name: 'Sashimi de Salmão', description: '8 fatias de salmão fresco', price: 58.0, category: 'sashimi', image_url: null, is_available: true },
      { name: 'Sashimi Misto', description: 'Combinação de peixes frescos (12 fatias)', price: 78.0, category: 'sashimi', image_url: null, is_available: true },
      
      // Bebidas
      { name: 'Saquê Premium', description: 'Saquê artesanal servido gelado', price: 45.0, category: 'bebida', image_url: null, is_available: true },
      { name: 'Chá Verde', description: 'Chá verde japonês tradicional', price: 12.0, category: 'bebida', image_url: null, is_available: true },
      { name: 'Refrigerante', description: 'Coca-Cola, Sprite ou Fanta', price: 8.0, category: 'bebida', image_url: null, is_available: true },
      
      // Sobremesas
      { name: 'Mochi', description: 'Doce de arroz com recheios variados', price: 18.0, category: 'sobremesa', image_url: null, is_available: true },
      { name: 'Dorayaki', description: 'Panqueca japonesa recheada com doce de feijão', price: 16.0, category: 'sobremesa', image_url: null, is_available: true }
    ]
  });

  // Criar mesas (1 a 15)
  for (let i = 1; i <= 15; i++) {
    await prisma.table.create({
      data: {
        id: i,
        session_token: `session_${i}_${Date.now()}`,
        status: 'livre'
      }
    });
  }

  console.log(`Created ${products.count} products and 15 tables.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
