import { z } from 'zod';

export const ApiUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().min(1).max(100),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ApiUser = z.infer<typeof ApiUserSchema>;

export const ApiUsersListSchema = z.object({
  success: z.literal(true),
  data: z.array(ApiUserSchema),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export function formatCreatedAt(createdAt: string): string {
  return new Date(createdAt).toLocaleDateString();
}
