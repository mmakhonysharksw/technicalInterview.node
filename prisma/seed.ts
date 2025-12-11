import { faker } from '@faker-js/faker';
import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client';
import { Status } from '../generated/prisma/enums';

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaBetterSqlite3({ url: connectionString });
const prisma = new PrismaClient({ adapter });

const managerOrganizations = [
  'ENELX',
  'Enel X',
  'ENELX ',
  'ENEL X ',
  'NOT ENEL X',
  'NOT ENELX',
  'NOT ENEL X WAY',
  'EW_CPO',
  'OCPI_WORKFORCE',
  'REV_IT_HBJ',
  'ACEA',
  'EMO_IT_HBJ',
  'ATE_IT_HBJ',
  '001_FI_HBJ',
  '220_IT_PCIP',
  'ONS_IT_HBJ',
  'A2A_IT_PCIP',
  'ENB_IT_HBJ',
  'LMS_NL_HBJ',
  'PWY_IT_HBJ',
  'ELE_IT_HBJ',
  'BPA_IT_HBJ',
  'IOY_DE_HBJ',
];

const powerCategories = ['QUICK', 'FAST', 'HPC', 'SLOW', 'HPC150', 'HPC350'];
const statuses = ['AVAILABLE', 'OUTOFSERVICE', 'OCCUPIED'];

function getRandom<T>(array: T[]) {
  return array[Math.floor(Math.random() * array.length)];
}

async function main() {
  // Reset data to avoid unique constraint errors on repeated seeds
  await prisma.station.deleteMany();
  await prisma.managerOrganization.deleteMany();
  await prisma.powerCategory.deleteMany();

  await prisma.managerOrganization.createMany({
    data: managerOrganizations.map((organizationName) => ({ organizationName })),
  });

  await prisma.powerCategory.createMany({
    data: powerCategories.map((category) => ({ category })),
  });

  const allManagerOrganizations = await prisma.managerOrganization.findMany();
  const allPowerCategories = await prisma.powerCategory.findMany();

  for (let i = 0; i < 20; i++) {
    const num = Number(Math.floor(Math.random() * 10) + 1);
    const lat = faker.location.latitude();
    const lon = faker.location.longitude();
    const status = getRandom(statuses) as Status;
    const fastCharge = Math.random() < 0.5;
    const serialNumber = faker.string
      .alphanumeric({ length: 10, exclude: ['_', '-'] })
      .toUpperCase();
    const address = faker.location.streetAddress();
    const flexProgram = Math.random() < 0.5;
    const maxPower = faker.number.int({ min: 5, max: 350 });
    const powerCategory = getRandom(allPowerCategories);
    const managerOrganization = getRandom(allManagerOrganizations);

    await prisma.station.create({
      data: {
        num,
        lat,
        lon,
        status,
        fastCharge,
        serialNumber,
        address,
        powerCategoryId: powerCategory.id,
        managerOrganizationId: managerOrganization.id,
        flexProgram,
        maxPower,
      },
    });
  }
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
