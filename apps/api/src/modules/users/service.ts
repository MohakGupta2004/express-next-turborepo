import { ConflictError, NotFoundError } from '../../errors';
import { prisma } from '../../lib/prisma';
import type { ListQuery } from './schema';

export const usersService = {
  async list({ page, limit }: ListQuery) {
    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({ skip: (page - 1) * limit, take: limit, orderBy: { id: 'asc' } }),
      prisma.user.count(),
    ]);
    return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
  },

  async get(id: number) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundError('User not found');
    return user;
  },

  async create(data: { email: string; name?: string }) {
    await this.ensureEmailFree(data.email);
    return prisma.user.create({ data });
  },

  async update(id: number, data: { email?: string; name?: string | null }) {
    await this.get(id);
    if (data.email) await this.ensureEmailFree(data.email, id);
    return prisma.user.update({ where: { id }, data });
  },

  async remove(id: number) {
    await prisma.user.delete({ where: { id } });
  },

  async ensureEmailFree(email: string, exceptId?: number) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.id !== exceptId) {
      throw new ConflictError('A user with this email already exists');
    }
  },
};
