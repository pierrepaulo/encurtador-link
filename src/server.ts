import { createApp } from './app';
import { env, validateEnv } from './config/env';
import prisma from './config/database';
import { PrismaUrlRepository } from './repositories/prisma-url.repository';

async function main(): Promise<void> {
  // Validar variáveis de ambiente
  validateEnv();

  // Conectar ao banco
  await prisma.$connect();
  console.log('Connected to database');

  // Criar repositório e app
  const repository = new PrismaUrlRepository(prisma);
  const app = createApp(repository);

  // Iniciar servidor
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
    console.log(`API docs available at http://localhost:${env.port}/docs`);
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

main().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
