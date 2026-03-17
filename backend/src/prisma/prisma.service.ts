import { Injectable, OnModuleInit } from '@nestjs/common';

// We use a dynamic require to avoid TypeScript errors when Prisma client
// hasn't been generated yet. Once `prisma generate` runs (on first docker-compose up),
// the real typings will be used by the running application.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let PrismaClientClass: any;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  PrismaClientClass = require('@prisma/client').PrismaClient;
} catch {
  PrismaClientClass = class {};
}

@Injectable()
export class PrismaService extends PrismaClientClass implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}
