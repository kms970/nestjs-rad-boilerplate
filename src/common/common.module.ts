import { Global, Module } from '@nestjs/common';
import { PrismaService } from './services/prisma.service';

/**
 * Common Module
 * Global module providing shared services like Prisma
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class CommonModule {}
