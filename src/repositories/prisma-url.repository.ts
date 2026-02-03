import { PrismaClient } from '@prisma/client';
import { UrlEntity } from '../types/url.types';
import { IUrlRepository, CreateUrlData } from './interfaces/url.repository.interface';

export class PrismaUrlRepository implements IUrlRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateUrlData): Promise<UrlEntity> {
    const url = await this.prisma.url.create({
      data: {
        shortCode: data.shortCode,
        originalUrl: data.originalUrl,
        expiresAt: data.expiresAt
      }
    });

    return this.mapToEntity(url);
  }

  async findByShortCode(shortCode: string): Promise<UrlEntity | null> {
    const url = await this.prisma.url.findUnique({
      where: { shortCode }
    });

    return url ? this.mapToEntity(url) : null;
  }

  async incrementClicks(shortCode: string): Promise<UrlEntity> {
    const url = await this.prisma.url.update({
      where: { shortCode },
      data: {
        clicks: { increment: 1 },
        lastClickAt: new Date()
      }
    });

    return this.mapToEntity(url);
  }

  async existsByShortCode(shortCode: string): Promise<boolean> {
    const count = await this.prisma.url.count({
      where: { shortCode }
    });

    return count > 0;
  }

  private mapToEntity(url: {
    id: number;
    shortCode: string;
    originalUrl: string;
    clicks: number;
    lastClickAt: Date | null;
    expiresAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): UrlEntity {
    return {
      id: url.id,
      shortCode: url.shortCode,
      originalUrl: url.originalUrl,
      clicks: url.clicks,
      lastClickAt: url.lastClickAt,
      expiresAt: url.expiresAt,
      createdAt: url.createdAt,
      updatedAt: url.updatedAt
    };
  }
}
