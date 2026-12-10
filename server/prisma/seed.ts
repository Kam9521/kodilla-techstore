import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const products = [
    {
      previousName: 'Mysz Logitech G502',
      name: 'Mysz Logitech G502',
      description: 'Gamingowa mysz komputerowa z precyzyjnym sensorem.',
      price: 249.99,
      image: '/images/products/mouse.webp',
      images: ['/images/products/mouse.webp'],
    },
    {
      previousName: 'Klawiatura mechaniczna',
      name: 'Klawiatura mechaniczna',
      description: 'Klawiatura gamingowa z podświetleniem RGB.',
      price: 329.99,
      image: '/images/products/keyboard.webp',
      images: ['/images/products/keyboard.webp'],
    },
    {
      previousName: 'Sluchawki gamingowe',
      name: 'Słuchawki gamingowe',
      description: 'Słuchawki nauszne z mikrofonem.',
      price: 199.99,
      image: '/images/products/headset.webp',
      images: ['/images/products/headset.webp'],
    },
    {
      previousName: 'Podkladka pod mysz XXL',
      name: 'Podkładka pod mysz XXL',
      description: 'Duża podkładka na biurko z antypoślizgowym spodem.',
      price: 79.99,
      image: '/images/products/mousepad.webp',
      images: ['/images/products/mousepad.webp'],
    },
  ];

  for (const { previousName, ...product } of products) {
    const existingProduct = await prisma.product.findFirst({
      where: {
        name: {
          in: [previousName, product.name],
        },
      },
    });

    if (existingProduct) {
      await prisma.product.update({
        where: { id: existingProduct.id },
        data: product,
      });

      console.log(`Updated product: ${product.name}`);
    } else {
      await prisma.product.create({
        data: product,
      });

      console.log(`Created product: ${product.name}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
