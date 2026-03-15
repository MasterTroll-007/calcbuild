import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const catalogItems = [
  // Zednictví
  { name: "Zdění z cihel Porotherm", unit: "m²", unitPrice: 1800, category: "zednictvi" },
  { name: "Vnitřní omítka strojní", unit: "m²", unitPrice: 350, category: "zednictvi" },
  { name: "Venkovní omítka", unit: "m²", unitPrice: 450, category: "zednictvi" },
  { name: "Obklad koupelna (včetně lepidla)", unit: "m²", unitPrice: 900, category: "zednictvi" },
  { name: "Dlažba (včetně lepidla)", unit: "m²", unitPrice: 800, category: "zednictvi" },
  { name: "Hydroizolace koupelny", unit: "m²", unitPrice: 350, category: "zednictvi" },
  { name: "Spárování obkladů", unit: "m²", unitPrice: 150, category: "zednictvi" },
  { name: "Překlad nad otvorem", unit: "ks", unitPrice: 1200, category: "zednictvi" },

  // Elektro
  { name: "Elektro - zásuvka (komplet)", unit: "ks", unitPrice: 850, category: "elektro" },
  { name: "Elektro - vypínač (komplet)", unit: "ks", unitPrice: 650, category: "elektro" },
  { name: "Elektro - světelný okruh", unit: "ks", unitPrice: 1500, category: "elektro" },
  { name: "Elektro - rozvaděč bytový", unit: "ks", unitPrice: 8500, category: "elektro" },
  { name: "Elektro - kabeláž (drážka + kabel)", unit: "m", unitPrice: 350, category: "elektro" },
  { name: "Elektro - revize", unit: "ks", unitPrice: 3500, category: "elektro" },

  // Instalatérství
  { name: "Rozvody vody (PPR)", unit: "m", unitPrice: 1200, category: "instalaterstvi" },
  { name: "Odpadní potrubí (HT)", unit: "m", unitPrice: 900, category: "instalaterstvi" },
  { name: "Montáž radiátoru", unit: "ks", unitPrice: 2500, category: "instalaterstvi" },
  { name: "Montáž WC", unit: "ks", unitPrice: 3500, category: "instalaterstvi" },
  { name: "Montáž umyvadla", unit: "ks", unitPrice: 2200, category: "instalaterstvi" },
  { name: "Montáž sprchového koutu", unit: "ks", unitPrice: 4500, category: "instalaterstvi" },
  { name: "Montáž vany", unit: "ks", unitPrice: 4000, category: "instalaterstvi" },
  { name: "Montáž baterie", unit: "ks", unitPrice: 1200, category: "instalaterstvi" },

  // Malířství
  { name: "Malování stěn (2 vrstvy)", unit: "m²", unitPrice: 85, category: "malirstvi" },
  { name: "Malování stropů", unit: "m²", unitPrice: 95, category: "malirstvi" },
  { name: "Nátěr radiátoru", unit: "ks", unitPrice: 650, category: "malirstvi" },
  { name: "Nátěr oken (oboustranný)", unit: "ks", unitPrice: 1800, category: "malirstvi" },
  { name: "Nátěr dveří", unit: "ks", unitPrice: 1200, category: "malirstvi" },
  { name: "Penetrace podkladu", unit: "m²", unitPrice: 35, category: "malirstvi" },

  // Podlahy
  { name: "Laminátová podlaha (pokládka)", unit: "m²", unitPrice: 650, category: "podlahy" },
  { name: "Vinylová podlaha (pokládka)", unit: "m²", unitPrice: 750, category: "podlahy" },
  { name: "Parkety (pokládka)", unit: "m²", unitPrice: 950, category: "podlahy" },
  { name: "Nivelace podlahy", unit: "m²", unitPrice: 280, category: "podlahy" },
  { name: "Podlahové lišty", unit: "m", unitPrice: 120, category: "podlahy" },

  // Sádrokartony
  { name: "SDK příčka (jednoduchá)", unit: "m²", unitPrice: 950, category: "sadrokartony" },
  { name: "SDK příčka (dvojitá)", unit: "m²", unitPrice: 1350, category: "sadrokartony" },
  { name: "SDK podhled rovný", unit: "m²", unitPrice: 850, category: "sadrokartony" },
  { name: "SDK podhled s bodovkami", unit: "m²", unitPrice: 1100, category: "sadrokartony" },
  { name: "SDK kastlík", unit: "m", unitPrice: 750, category: "sadrokartony" },
  { name: "SDK předstěna", unit: "m²", unitPrice: 800, category: "sadrokartony" },

  // Bourací práce
  { name: "Bourání příčky (cihla)", unit: "m²", unitPrice: 450, category: "bouraci" },
  { name: "Bourání příčky (SDK)", unit: "m²", unitPrice: 200, category: "bouraci" },
  { name: "Odstranění obkladů/dlažby", unit: "m²", unitPrice: 250, category: "bouraci" },
  { name: "Odstranění omítek", unit: "m²", unitPrice: 180, category: "bouraci" },
  { name: "Odvoz suti (kontejner)", unit: "ks", unitPrice: 6500, category: "bouraci" },
  { name: "Úklid po stavbě", unit: "m²", unitPrice: 55, category: "bouraci" },
];

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.quoteItem.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.client.deleteMany();
  await prisma.catalogItem.deleteMany();
  await prisma.settings.deleteMany();

  // Seed catalog items
  for (const item of catalogItems) {
    await prisma.catalogItem.create({ data: item });
  }
  console.log(`Created ${catalogItems.length} catalog items`);

  // Seed default settings
  await prisma.settings.create({
    data: {
      id: "default",
      companyName: "",
      ico: "",
      dic: "",
      address: "",
      bankAccount: "",
      phone: "",
      email: "",
      defaultValidity: 30,
      defaultNotes:
        "Cena je platná po dobu uvedenou na nabídce. V ceně nejsou zahrnuty materiálové vícepráce. Platební podmínky: 50% záloha, 50% po dokončení.",
      vatPayer: true,
    },
  });
  console.log("Created default settings");

  // Seed sample clients
  const client1 = await prisma.client.create({
    data: {
      name: "Jan Novák",
      email: "jan.novak@email.cz",
      phone: "+420 602 123 456",
      address: "Pražská 15, 110 00 Praha 1",
    },
  });

  await prisma.client.create({
    data: {
      name: "ABC Stavby s.r.o.",
      email: "info@abcstavby.cz",
      phone: "+420 731 987 654",
      address: "Brněnská 42, 602 00 Brno",
      company: "ABC Stavby s.r.o.",
      ico: "12345678",
    },
  });
  console.log("Created 2 sample clients");

  // Seed sample quote
  const quote = await prisma.quote.create({
    data: {
      number: "NAB-2026-001",
      clientId: client1.id,
      buildAddress: "Vinohradská 100, Praha 2",
      description: "Kompletní rekonstrukce koupelny",
      status: "koncept",
      notes:
        "Cena je platná po dobu uvedenou na nabídce. V ceně nejsou zahrnuty materiálové vícepráce. Platební podmínky: 50% záloha, 50% po dokončení.",
      items: {
        create: [
          { name: "Bourání příčky (cihla)", unit: "m²", quantity: 8, unitPrice: 450, discount: 0, sortOrder: 0 },
          { name: "Odstranění obkladů/dlažby", unit: "m²", quantity: 25, unitPrice: 250, discount: 0, sortOrder: 1 },
          { name: "Hydroizolace koupelny", unit: "m²", quantity: 12, unitPrice: 350, discount: 0, sortOrder: 2 },
          { name: "Obklad koupelna (včetně lepidla)", unit: "m²", quantity: 18, unitPrice: 900, discount: 5, sortOrder: 3 },
          { name: "Dlažba (včetně lepidla)", unit: "m²", quantity: 7, unitPrice: 800, discount: 0, sortOrder: 4 },
          { name: "Rozvody vody (PPR)", unit: "m", quantity: 12, unitPrice: 1200, discount: 0, sortOrder: 5 },
          { name: "Montáž WC", unit: "ks", quantity: 1, unitPrice: 3500, discount: 0, sortOrder: 6 },
          { name: "Montáž umyvadla", unit: "ks", quantity: 1, unitPrice: 2200, discount: 0, sortOrder: 7 },
          { name: "Montáž sprchového koutu", unit: "ks", quantity: 1, unitPrice: 4500, discount: 0, sortOrder: 8 },
          { name: "Odvoz suti (kontejner)", unit: "ks", quantity: 1, unitPrice: 6500, discount: 0, sortOrder: 9 },
        ],
      },
    },
  });
  console.log(`Created sample quote: ${quote.number}`);

  console.log("Seeding complete!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
