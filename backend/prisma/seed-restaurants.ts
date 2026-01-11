/**
 * Seed do banco de dados com restaurantes exemplo
 * Execução: npx prisma db seed
 */

import { PrismaClient, PlanType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Limpar dados existentes (opcional - comentar em produção)
  await prisma.restaurant.deleteMany();

  // Restaurante 1: Sakura Sushi (Tema Dourado/Preto)
  const sakura = await prisma.restaurant.upsert({
    where: { slug: 'sakura' },
    update: {},
    create: {
      name: 'Sakura Sushi',
      slug: 'sakura',
      plan: 'PRO',
      email: 'contato@sakurasushi.com.br',
      phone: '(11) 99999-1111',
      logoUrl: 'https://i.imgur.com/example-sakura-logo.png',
      primaryColor: '#D4AF37', // Dourado
      bgColor: '#0f172a', // Azul escuro/Preto
      fontFamily: 'Inter',
      coverUrl: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351',
    },
  });

  // Restaurante 2: Ninja Roll (Tema Vermelho/Preto)
  const ninja = await prisma.restaurant.upsert({
    where: { slug: 'ninjaroll' },
    update: {},
    create: {
      name: 'Ninja Roll',
      slug: 'ninjaroll',
      plan: 'ENTERPRISE',
      email: 'contato@ninjaroll.com',
      phone: '(11) 98888-2222',
      logoUrl: null,
      primaryColor: '#DC2626', // Vermelho
      bgColor: '#111827', // Cinza escuro
      fontFamily: 'Playfair Display',
      coverUrl: 'https://images.unsplash.com/photo-1553621042-f6e147245754',
    },
  });

  // Restaurante 3: Zen Garden (Tema Verde/Branco)
  const zen = await prisma.restaurant.upsert({
    where: { slug: 'zengarden' },
    update: {},
    create: {
      name: 'Zen Garden',
      slug: 'zengarden',
      plan: 'STARTER',
      email: 'contato@zengarden.com',
      phone: '(11) 97777-3333',
      logoUrl: null,
      primaryColor: '#10B981', // Verde esmeralda
      bgColor: '#F9FAFB', // Branco gelo
      fontFamily: 'Roboto',
      coverUrl: 'https://images.unsplash.com/photo-1563612116625-3012372fccce',
    },
  });

  // Restaurante 4: Tokyo Fusion (Tema Roxo/Preto)
  const tokyo = await prisma.restaurant.upsert({
    where: { slug: 'tokyofusion' },
    update: {},
    create: {
      name: 'Tokyo Fusion',
      slug: 'tokyofusion',
      plan: 'PRO',
      email: 'contato@tokyofusion.com',
      phone: '(11) 96666-4444',
      logoUrl: null,
      primaryColor: '#8B5CF6', // Roxo
      bgColor: '#1F2937', // Cinza grafite
      fontFamily: 'Montserrat',
      coverUrl: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10',
    },
  });

  console.log('✅ Seed completed!');
  console.log('📍 Restaurantes criados:');
  console.log(`   - ${sakura.name} (/${sakura.slug})`);
  console.log(`   - ${ninja.name} (/${ninja.slug})`);
  console.log(`   - ${zen.name} (/${zen.slug})`);
  console.log(`   - ${tokyo.name} (/${tokyo.slug})`);
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
