import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const products = [
    {
      slug: "ajwa-dates-1kg",
      nameEn: "Ajwa Dates (1kg)",
      nameAr: "تمر عجوة (١ كجم)",
      priceHalalas: 8500,
      stock: 25,
      imageUrl: null,
    },
    {
      slug: "saudi-coffee-500g",
      nameEn: "Saudi Coffee (500g)",
      nameAr: "قهوة سعودية (٥٠٠ جم)",
      priceHalalas: 4500,
      stock: 40,
      imageUrl: null,
    },
    {
      slug: "oud-bakhoor-box",
      nameEn: "Oud Bakhoor Box",
      nameAr: "علبة بخور عود",
      priceHalalas: 12000,
      stock: 15,
      imageUrl: null,
    },
  ];

  for (const item of products) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        priceHalalas: item.priceHalalas,
        stock: item.stock,
      },
      create: item,
    });
  }

  console.log("Seeded 3 Saudi store products.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
