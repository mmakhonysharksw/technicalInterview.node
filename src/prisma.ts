import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../generated/prisma/client.js';
import { logger } from './utils/logger.js';

const connectionString = process.env.DATABASE_URL || 'file:./dev.db';

let prisma: PrismaClient;

try {
  const adapter = new PrismaBetterSqlite3({ url: connectionString });
  prisma = new PrismaClient({ adapter });

  // Eagerly test the connection so the service fails fast on startup.
  prisma
    .$connect()
    .then(() => logger.info('Database connection established'))
    .catch((error) => {
      logger.fatal({ err: error }, 'Failed to connect to database');
      process.exit(1);
    });
} catch (error) {
  logger.fatal({ err: error }, 'Failed to initialize database adapter');
  process.exit(1);
}

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export { prisma };
