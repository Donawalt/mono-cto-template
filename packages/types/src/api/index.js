import { z } from 'zod';
export var API;
(function (API) {
    let Endpoints;
    (function (Endpoints) {
        Endpoints.USERS = '/api/users';
        Endpoints.POSTS = '/api/posts';
        Endpoints.COMMENTS = '/api/comments';
        Endpoints.AUTH = '/api/auth';
    })(Endpoints = API.Endpoints || (API.Endpoints = {}));
    let Validators;
    (function (Validators) {
        Validators.CreateUserSchema = z.object({
            email: z.string().email(),
            name: z.string().min(1).max(100),
            password: z.string().min(8).max(100),
        });
        Validators.UpdateUserSchema = z.object({
            name: z.string().min(1).max(100).optional(),
            email: z.string().email().optional(),
        });
        Validators.CreatePostSchema = z.object({
            title: z.string().min(1).max(200),
            content: z.string().min(1),
            published: z.boolean().default(false),
        });
        Validators.UpdatePostSchema = z.object({
            title: z.string().min(1).max(200).optional(),
            content: z.string().min(1).optional(),
            published: z.boolean().optional(),
        });
        Validators.CreateCommentSchema = z.object({
            content: z.string().min(1).max(1000),
            postId: z.string().uuid(),
        });
        Validators.LoginSchema = z.object({
            email: z.string().email(),
            password: z.string().min(1),
        });
        Validators.PaginationSchema = z.object({
            page: z.number().int().positive().default(1),
            limit: z.number().int().positive().max(100).default(20),
        });
    })(Validators = API.Validators || (API.Validators = {}));
})(API || (API = {}));
