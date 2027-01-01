import { z } from 'zod';
export const UserSchema = z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    name: z.string().min(1),
    createdAt: z.date(),
    updatedAt: z.date(),
});
export const PostSchema = z.object({
    id: z.string().uuid(),
    title: z.string().min(1).max(200),
    content: z.string(),
    authorId: z.string().uuid(),
    published: z.boolean(),
    createdAt: z.date(),
    updatedAt: z.date(),
});
export const CommentSchema = z.object({
    id: z.string().uuid(),
    content: z.string().min(1),
    postId: z.string().uuid(),
    authorId: z.string().uuid(),
    createdAt: z.date(),
    updatedAt: z.date(),
});
