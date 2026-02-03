import { Application } from 'express';
import { createApp } from '../../src/app';
import { InMemoryUrlRepository } from '../../src/repositories/in-memory-url.repository';

export function createTestApp(): { app: Application; repository: InMemoryUrlRepository } {
  const repository = new InMemoryUrlRepository();
  const app = createApp(repository);
  return { app, repository };
}
