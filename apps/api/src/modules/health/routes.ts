import { Router } from 'express';

import { asyncHandler, ok } from '../../lib/http';
import { prisma } from '../../lib/prisma';
import { redis } from '../../lib/redis';

export const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  ok(res, { status: 'ok', uptime: process.uptime() });
});

healthRoutes.get(
  '/ready',
  asyncHandler(async (_req, res) => {
    const [db, cache] = await Promise.all([
      ping(() => prisma.$queryRaw`SELECT 1`),
      ping(() => redis.ping()),
    ]);
    const ready = db && cache;
    res.status(ready ? 200 : 503).json({
      success: ready,
      data: {
        status: ready ? 'ready' : 'not_ready',
        database: db ? 'up' : 'down',
        redis: cache ? 'up' : 'down',
      },
    });
  })
);

async function ping(check: () => Promise<unknown>): Promise<boolean> {
  try {
    await check();
    return true;
  } catch {
    return false;
  }
}
