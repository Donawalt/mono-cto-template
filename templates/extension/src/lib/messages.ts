import { z } from 'zod';

export const MessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('PING') }),
  z.object({ type: z.literal('GET_COUNT') }),
  z.object({ type: z.literal('INCREMENT') }),
]);

export type Message = z.infer<typeof MessageSchema>;

export function parseMessage(data: unknown): Message | null {
  const parsed = MessageSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export const ResponseSchema = z.object({
  ok: z.boolean(),
  count: z.number().int().nonnegative().optional(),
  error: z.string().optional(),
});

export type ResponseMessage = z.infer<typeof ResponseSchema>;
