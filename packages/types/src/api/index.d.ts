import { z } from 'zod';
import type { User, Post, Comment, PaginatedResponse } from '../db';
export declare namespace API {
    namespace Endpoints {
        const USERS: "/api/users";
        const POSTS: "/api/posts";
        const COMMENTS: "/api/comments";
        const AUTH: "/api/auth";
    }
    namespace Validators {
        const CreateUserSchema: z.ZodObject<{
            email: z.ZodString;
            name: z.ZodString;
            password: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            email: string;
            password: string;
            name: string;
        }, {
            email: string;
            password: string;
            name: string;
        }>;
        const UpdateUserSchema: z.ZodObject<{
            name: z.ZodOptional<z.ZodString>;
            email: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            email?: string | undefined;
            name?: string | undefined;
        }, {
            email?: string | undefined;
            name?: string | undefined;
        }>;
        const CreatePostSchema: z.ZodObject<{
            title: z.ZodString;
            content: z.ZodString;
            published: z.ZodDefault<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            content: string;
            published: boolean;
        }, {
            title: string;
            content: string;
            published?: boolean | undefined;
        }>;
        const UpdatePostSchema: z.ZodObject<{
            title: z.ZodOptional<z.ZodString>;
            content: z.ZodOptional<z.ZodString>;
            published: z.ZodOptional<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            title?: string | undefined;
            content?: string | undefined;
            published?: boolean | undefined;
        }, {
            title?: string | undefined;
            content?: string | undefined;
            published?: boolean | undefined;
        }>;
        const CreateCommentSchema: z.ZodObject<{
            content: z.ZodString;
            postId: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            content: string;
            postId: string;
        }, {
            content: string;
            postId: string;
        }>;
        const LoginSchema: z.ZodObject<{
            email: z.ZodString;
            password: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            email: string;
            password: string;
        }, {
            email: string;
            password: string;
        }>;
        const PaginationSchema: z.ZodObject<{
            page: z.ZodDefault<z.ZodNumber>;
            limit: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            page: number;
            limit: number;
        }, {
            page?: number | undefined;
            limit?: number | undefined;
        }>;
    }
    namespace Requests {
        type CreateUser = z.infer<typeof Validators.CreateUserSchema>;
        type UpdateUser = z.infer<typeof Validators.UpdateUserSchema>;
        type CreatePost = z.infer<typeof Validators.CreatePostSchema>;
        type UpdatePost = z.infer<typeof Validators.UpdatePostSchema>;
        type CreateComment = z.infer<typeof Validators.CreateCommentSchema>;
        type Login = z.infer<typeof Validators.LoginSchema>;
        type Pagination = z.infer<typeof Validators.PaginationSchema>;
    }
    namespace Responses {
        interface Success<T> {
            success: true;
            data: T;
        }
        interface Error {
            success: false;
            error: {
                code: string;
                message: string;
                details?: unknown;
            };
        }
        type Result<T> = Success<T> | Error;
        type UserResponse = Result<User>;
        type UsersResponse = Result<PaginatedResponse<User>>;
        type PostResponse = Result<Post>;
        type PostsResponse = Result<PaginatedResponse<Post>>;
        type CommentResponse = Result<Comment>;
        type CommentsResponse = Result<PaginatedResponse<Comment>>;
        type AuthResponse = Result<{
            token: string;
            user: User;
        }>;
    }
}
